import React, { Component, createRef } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { withRouter } from '../helpers/withRouter';

import './authStyles.css';
import * as actions from '../../store/actions';
import { singleMedia } from '../helpers/silgleMedia';
import { getAuthErrorMessage, logAuthError } from './authErrors';
import { validateEmail, validatePasswordEntered } from './validation';

import Input from '../UI/Input/Input';
import { pagePath } from '../helpers/paths';

class SignIn extends Component {
    state = {
        mode: 'signin', // 'signin' | 'reset'
        email: '',
        password: '',
        touched: {},
        submitted: false,
        resetStatus: 'idle', // 'idle' | 'sending' | 'sent'
        resetError: '',
    };

    emailRef = createRef();
    passwordRef = createRef();

    getErrors = () => {
        const { mode, email, password } = this.state;
        return {
            email: validateEmail(email),
            password: mode === 'signin' ? validatePasswordEntered(password) : '',
        };
    };

    // Show a field error only after the user left the field or tried to submit
    visibleError = (field, errors) => {
        const { touched, submitted } = this.state;
        return touched[field] || submitted ? errors[field] : '';
    };

    handleChange = (e) => {
        const { authError, clearError } = this.props;
        this.setState({ [e.target.name]: e.target.value, resetError: '' });
        if (authError) {
            clearError();
        }
    };

    handleBlur = (e) => {
        const { name } = e.target;
        this.setState(prev => ({ touched: { ...prev.touched, [name]: true } }));
    };

    focusFirstInvalid = (errors) => {
        if (errors.email) {
            this.emailRef.current?.focus();
        } else if (errors.password) {
            this.passwordRef.current?.focus();
        }
    };

    handleSubmit = (e) => {
        e.preventDefault();
        const { loading, signIn } = this.props;
        const { email, password } = this.state;
        const errors = this.getErrors();

        this.setState({ submitted: true });
        if (errors.email || errors.password) {
            this.focusFirstInvalid(errors);
            return;
        }
        if (!loading) {
            signIn({ email: email.trim(), password });
        }
    };

    handleResetSubmit = (e) => {
        e.preventDefault();
        const { sendPasswordReset } = this.props;
        const email = this.state.email.trim();
        const errors = this.getErrors();

        this.setState({ submitted: true });
        if (errors.email) {
            this.focusFirstInvalid(errors);
            return;
        }

        this.setState({ resetStatus: 'sending', resetError: '' });
        sendPasswordReset(email)
            .then(() => this.setState({ resetStatus: 'sent' }))
            .catch((error) => {
                // Don't reveal whether an account exists for this email
                if (error.code === 'auth/user-not-found') {
                    this.setState({ resetStatus: 'sent' });
                    return;
                }
                logAuthError(error);
                this.setState({ resetStatus: 'idle', resetError: getAuthErrorMessage(error) });
            });
    };

    switchMode = (mode) => {
        const { authError, clearError } = this.props;
        if (authError) {
            clearError();
        }
        this.setState({ mode, password: '', touched: {}, submitted: false, resetStatus: 'idle', resetError: '' });
    };

    componentDidUpdate(prevProps) {
        const { uid, history } = this.props;

        if (prevProps.uid !== uid) {
            // Redirect to Collections
            history.push(`/collections/all_media`);
        }
    }

    componentWillUnmount() {
        const {
            uid,
            getCollectionFromFirestore,
            clearError,
            authError,
            fetchSelected,
            selectedMediaType,
            showModal,
            history,
            selectedMedia: { selected, selectedId },
            search: { mediaType, filterType, currentPage, viewing },
            collections: { status },
        } = this.props;

        // if login success - get collections ( if any)
        if (uid) {
            getCollectionFromFirestore();
            if (selected) {

                singleMedia(mediaType, selectedId, fetchSelected, selectedMediaType, showModal);
                if (viewing) {
                    history.push(`${pagePath(mediaType, filterType, currentPage)}/id=${selectedId}`);
                } else {
                    history.push(`/collections/${status}/${mediaType}/id=${selectedId}`);
                }
            } else if (!viewing) {
                history.push(`/collections/${status}`);

            } else {
                history.push(pagePath(mediaType, filterType, currentPage));
            }
        }


        // if there was an arror, cleared it from state on unmount
        if (authError) {
            clearError();
        }
    }

    renderResetForm() {
        const { email, resetStatus, resetError } = this.state;
        const errors = this.getErrors();
        const sending = resetStatus === 'sending';

        if (resetStatus === 'sent') {
            return (
                <div key="reset-sent" className="auth-card">
                    <h5 className="auth-title">Check your email</h5>
                    <p className="auth-success" role="status">
                        <i className="material-icons" aria-hidden="true">mark_email_read</i>
                        <span>If an account exists for <strong>{email.trim()}</strong>, we've sent a link to reset
                            your password. It can take a few minutes to arrive, so check your spam folder too.</span>
                    </p>
                    <button type="button" className="btn sign z-depth-0" onClick={() => this.switchMode('signin')}>
                        Back to sign in
                    </button>
                </div>
            );
        }

        return (
            <form key="reset" className="auth-card" onSubmit={this.handleResetSubmit} noValidate>
                <h5 className="auth-title">Reset your password</h5>
                <p className="auth-subtitle">Enter the email you signed up with and we'll send you a link to choose a new
                    password.</p>
                <Input
                    id="reset-email"
                    name="email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    error={this.visibleError('email', errors)}
                    inputRef={this.emailRef}
                    onChange={this.handleChange}
                    onBlur={this.handleBlur}/>
                {resetError ? <p className="auth-form-error" role="alert">{resetError}</p> : null}
                <button type="submit" className="btn sign z-depth-0" disabled={sending} aria-busy={sending}>
                    {sending ? 'Sending…' : 'Send reset link'}
                </button>
                <button type="button" className="auth-link-button" onClick={() => this.switchMode('signin')}>
                    Back to sign in
                </button>
            </form>
        );
    }

    render() {
        const { authError, loading } = this.props;
        const { mode, email, password } = this.state;

        if (mode === 'reset') {
            return <div className="container">{this.renderResetForm()}</div>;
        }

        const errors = this.getErrors();
        const authMessage = getAuthErrorMessage(authError);

        return (
            <div className="container">
                <form key="signin" className="auth-card" onSubmit={this.handleSubmit} noValidate>
                    <h5 className="auth-title">Sign in</h5>
                    <p className="auth-subtitle">Welcome back! Sign in to manage your collection.</p>
                    <Input
                        id="signin-email"
                        name="email"
                        label="Email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        error={this.visibleError('email', errors)}
                        inputRef={this.emailRef}
                        onChange={this.handleChange}
                        onBlur={this.handleBlur}/>
                    <Input
                        id="signin-password"
                        name="password"
                        label="Password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        error={this.visibleError('password', errors)}
                        inputRef={this.passwordRef}
                        onChange={this.handleChange}
                        onBlur={this.handleBlur}/>
                    <button type="button" className="auth-link-button auth-forgot" onClick={() => this.switchMode('reset')}>
                        Forgot your password?
                    </button>
                    {authMessage ? <p className="auth-form-error" role="alert">{authMessage}</p> : null}
                    <button type="submit" className="btn sign z-depth-0" disabled={loading} aria-busy={loading}>
                        {loading ? 'Signing in…' : 'Sign in'}
                    </button>
                    <p className="auth-switch">New here? <Link to="/signup">Create an account</Link></p>
                </form>
            </div>
        );
    }
}

const mapStateToProps = (state) => {
    return {
        // auth state
        authError: state.auth.authError,
        loading: state.auth.loading,

        // firebase state
        uid: state.firebase.auth.uid,

        // Search / Fetch state
        search: state.search,

        // SingleMedia state
        selectedMedia: state.selectedMedia,

        // Collections state
        collections: state.collections,
    };
};

const mapDispatchToProps = dispatch => {
    return {
        // authActions
        signIn: (credentials) => dispatch(actions.signIn(credentials)),
        clearError: () => dispatch(actions.clearError()),
        sendPasswordReset: (email) => dispatch(actions.sendPasswordReset(email)),

        // fetchFilteredMediaAction
        currentlyViewing: () => dispatch(actions.currentlyViewing()),

        // collectionActions
        getCollectionFromFirestore: () => dispatch(actions.getCollectionFromFirestore()),

        // selectedAction
        fetchSelected: (id, mediaType) => dispatch(actions.fetchSelected(id, mediaType)),
        selectedMediaType: (type) => dispatch(actions.selectedMediaType(type)),
        showModal: () => dispatch(actions.showModal()),
        setSelected: () => dispatch(actions.setSelected()),
    };
};

export default connect(mapStateToProps, mapDispatchToProps)(withRouter(SignIn));