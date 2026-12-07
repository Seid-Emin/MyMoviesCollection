import React, { Component, createRef } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { withRouter } from '../helpers/withRouter';

import './authStyles.css';
import * as actions from '../../store/actions';
import { getAuthErrorMessage } from './authErrors';
import { PASSWORD_RULES, validateEmail, validateName, validateNewPassword } from './validation';

import Input from '../UI/Input/Input';
import { pagePath } from '../helpers/paths';

const FIELDS = [
    { name: 'firstName', label: 'First name', type: 'text', autoComplete: 'given-name' },
    { name: 'lastName', label: 'Last name', type: 'text', autoComplete: 'family-name' },
    { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
    { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
];

const validate = ({ firstName, lastName, email, password }) => ({
    firstName: validateName(firstName, 'first name'),
    lastName: validateName(lastName, 'last name'),
    email: validateEmail(email),
    password: validateNewPassword(password),
});


class SingUp extends Component {
    state = {
        values: { firstName: '', lastName: '', email: '', password: '' },
        touched: {},
        submitted: false,
    };

    fieldRefs = Object.fromEntries(FIELDS.map(field => [field.name, createRef()]));

    handleChange = (e) => {
        const { name, value } = e.target;
        const { authError, clearError } = this.props;

        this.setState(prev => ({ values: { ...prev.values, [name]: value } }));
        if (authError) {
            clearError();
        }
    };

    handleBlur = (e) => {
        const { name } = e.target;
        this.setState(prev => ({ touched: { ...prev.touched, [name]: true } }));
    };

    handleSubmit = (e) => {
        e.preventDefault();
        const { signUp, loading } = this.props;
        const { values } = this.state;
        const errors = validate(values);

        this.setState({ submitted: true });

        const firstInvalid = FIELDS.find(field => errors[field.name]);
        if (firstInvalid) {
            this.fieldRefs[firstInvalid.name].current?.focus();
            return;
        }

        if (!loading) {
            signUp({
                firstName: values.firstName.trim(),
                lastName: values.lastName.trim(),
                email: values.email.trim(),
                password: values.password,
            });
        }
    };

    componentDidUpdate(prevProps) {
        const {
            uid, history,
            search: { currentPage, mediaType, filterType },
        } = this.props;

        if (prevProps.uid !== uid) {
            // Redirect to Main Content
            history.push(pagePath(mediaType, filterType, currentPage));
        }
    }

    componentWillUnmount() {
        const { clearError, authError } = this.props;
        // if there was an error, clear it from state on unmount
        if (authError) {
            clearError();
        }
    }

    renderPasswordRules() {
        const { password } = this.state.values;

        return (
            <ul className="auth-password-rules" aria-label="Password requirements">
                {PASSWORD_RULES.map(rule => {
                    const met = rule.test(password);
                    return (
                        <li key={rule.id} className={met ? 'met' : undefined}>
                            <i className="material-icons" aria-hidden="true">{met ? 'check_circle' : 'radio_button_unchecked'}</i>
                            {rule.label}
                            <span className="visually-hidden">{met ? ' (done)' : ' (not yet)'}</span>
                        </li>
                    );
                })}
            </ul>
        );
    }

    render() {
        const { authError, loading } = this.props;
        const { values, touched, submitted } = this.state;
        const errors = validate(values);
        const authMessage = getAuthErrorMessage(authError);

        return (
            <div className="container">
                <form className="auth-card" onSubmit={this.handleSubmit} noValidate>
                    <h5 className="auth-title">Create your account</h5>
                    <p className="auth-subtitle">Keep track of what you’re watching, what you’ve finished and what’s next.</p>
                    <p className="auth-required-note">All fields are required.</p>
                    {FIELDS.map(field => (
                        <Input
                            key={field.name}
                            id={`signup-${field.name}`}
                            name={field.name}
                            label={field.label}
                            type={field.type}
                            autoComplete={field.autoComplete}
                            value={values[field.name]}
                            error={touched[field.name] || submitted ? errors[field.name] : ''}
                            hint={field.name === 'password' ? this.renderPasswordRules() : null}
                            inputRef={this.fieldRefs[field.name]}
                            onChange={this.handleChange}
                            onBlur={this.handleBlur}/>
                    ))}
                    {authMessage ? (
                        <p className="auth-form-error" role="alert">
                            {authMessage}
                            {authError?.code === 'auth/email-already-in-use'
                                ? <> <Link to="/signin">Go to sign in</Link></>
                                : null}
                        </p>
                    ) : null}
                    <button type="submit" className="btn sign z-depth-0" disabled={loading} aria-busy={loading}>
                        {loading ? 'Creating account…' : 'Create account'}
                    </button>
                    <p className="auth-switch">Already have an account? <Link to="/signin">Sign in</Link></p>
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

        // search state
        search: state.search,
    };
};

const mapDispatchToProps = dispatch => {
    return {
        // authActions
        signUp: (newUser) => dispatch(actions.signUp(newUser)),
        clearError: () => dispatch(actions.clearError()),
    };
};

export default connect(mapStateToProps, mapDispatchToProps)(withRouter(SingUp));
