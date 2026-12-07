import React, { Component, createRef } from 'react';
import { Routes, Route } from 'react-router-dom';
import { connect } from 'react-redux';
import { withRouter } from '../../helpers/withRouter';
import { CSSTransition, TransitionGroup } from 'react-transition-group';

import './Content.css';

// Redux actions
import * as actions from '../../../store/actions';

// Components
import Cards from '../Cards/Cards';
import Categories from '../Categories/Categories';
import Backdrop from '../../UI/Backdrop/Backdrop';
import Spinner from '../../UI/Spinner/Spinner';
import Modal from '../../UI/Modal/Modal';
import SignIn from '../../auth/SignIn';
import SignUp from '../../auth/SingUp';
import Collections from '../../layouts/Collections/Collections';
import { pagePath } from '../../helpers/paths';


class Content extends Component {
    modalRef = createRef();

    componentDidMount() {
        const {
            search: { mediaType, filterType, currentPage },
            preloadSelected,
            getCollectionFromFirestore,
            fetchMultiSearch,
            fetchFilteredMedia,
            setSearchText,
            history,
            currentlyViewing,
            location,
        } = this.props;
        let pathName = location.pathname;

        // if url with opened sideMenu is entered - remove it
        if (pathName.includes('/sideMenu=1')) {
            history.push('/movie/now_playing/page=1');
            pathName = pathName.replace('/sideMenu=1', '');
        }

        const authorId = localStorage.getItem('userId');
        if (authorId) {
            getCollectionFromFirestore();
        }

        let pathMediaType = null;
        let pathPageNum = null;
        // Check initial URL. If inluced id, load that media
        if (pathName.includes('/id=')) {
            // let path = pathName.replace('/id=', '');
            let pathID = pathName.slice(pathName.lastIndexOf('/'), pathName.length).replace('/', ''); // remove '/id=' later
            pathName = pathName.replace(`/${pathID}`, '');

            // Check initial path and set pathMediaType

            if (pathName.includes('collections')) {
                pathMediaType = pathName.slice(pathName.lastIndexOf('/'), pathName.length).replace('/', '');
            } else {
                pathPageNum = pathName.slice(pathName.lastIndexOf('/'), pathName.length);
                pathName = pathName.replace(pathPageNum, '');

                let pathFilterType = pathName.slice(pathName.lastIndexOf('/'), pathName.length).replace('/', '');
                pathMediaType = pathName.replace(`/${pathFilterType}`, '');
            }

            pathMediaType = pathMediaType.replace('/', '');
            pathID = pathID.replace('id=', ''); // get only numbers

            let initialMediaPath = `/${pathMediaType}/${pathID}`;
            preloadSelected(initialMediaPath);
        } else if (/^\/(movie|tv)\/[a-z_]+\/(page=)?\d+\/?$/.test(pathName)) {
            // List page, e.g. /movie/now_playing/page=2 (older links may omit "page=")
            const [, pathMediaType, pathFilterType, pageSegment] = pathName.split('/');
            const page = Number(pageSegment.replace('page=', '')) || 1;
            if (!pageSegment.startsWith('page=')) {
                history.replace(pagePath(pathMediaType, pathFilterType, page));
            }
            fetchFilteredMedia(pathMediaType, pathFilterType, page, page - 1);
            currentlyViewing();
        } else if (pathName.includes('/search')) {
            let query = pathName.replace('/search=', '');
            try {
                query = decodeURIComponent(query);
            } catch {
                // keep the raw query if it is not valid URI encoding
            }
            setSearchText(query);
            fetchMultiSearch(query);
        } else if (pathName.includes('/collections') || pathName.includes('/Collections')) {
            history.push('/collections/all_media');
        } else if (pathName.includes('/singin') || pathName.includes('/signup')) {
            // console.log('Sign in or Sign up');
            // history.push(pathName);
        } else if (pathName === '/') {
            history.push(pagePath(mediaType, filterType, currentPage));
            fetchFilteredMedia(mediaType, filterType);
            currentlyViewing();
        } else if (!pathName.includes('/collections')) {
            currentlyViewing();
        } else {
            history.push(pagePath(mediaType, filterType, currentPage));
            fetchFilteredMedia(mediaType, filterType);
        }
    }

    handleHideModal = () => {
        const {
            search: { mediaType, filterType, currentPage, searchText },
            hideModal,
            history,
            status,
            location,
        } = this.props;

        // route to last path according to state
        const pathName = location.pathname;

        if (pathName.includes('/collections')) {
            history.push(`/collections/${status}`);
        } else if (searchText) {
            history.push(`/search=${searchText}`);
        } else {
            history.push(pagePath(mediaType, filterType, currentPage));
        }

        hideModal();
    };

    render() {
        const { showInfo, loadingSearch, location } = this.props;

        const modal = showInfo ?
            <CSSTransition
                in={showInfo}
                appear={showInfo}
                key="modal"
                timeout={300}
                nodeRef={this.modalRef}
                classNames="modalAnimate"
                mountOnEnter
                unmountOnExit>
                <Modal nodeRef={this.modalRef} handler={this.handleHideModal} showInfo={showInfo}/>
            </CSSTransition>
            : null;

        return (
            <main className="content-grid layout">
                {showInfo ? <Backdrop handler={this.handleHideModal} showInfo={showInfo}/> : null}
                <Categories/>
                <div className="content-wrapper">
                    {loadingSearch ? <Spinner/> : null}
                    <Routes location={location}>
                        {/* "/" redirects in componentDidMount */}
                        <Route path="/" element={null}/>
                        <Route path="/signin" element={<SignIn/>}/>
                        <Route path="/signup" element={<SignUp/>}/>
                        {/* /:mediaType/:filterType/page=:number[/id=...|/sideMenu=1] */}
                        <Route path="/:mediaType/:filterType/:page/*"
                               element={<Cards backdropHandler={this.handleHideModal}/>}/>
                        {/* /search=:query */}
                        <Route path="/:search"
                               element={<Cards backdropHandler={this.handleHideModal}/>}/>
                        <Route path="/collections/:status/*"
                               element={<Collections backdropHandler={this.handleHideModal}/>}/>
                    </Routes>
                </div>
                <TransitionGroup className="transitionModal">
                    {modal}
                </TransitionGroup>
            </main>
        );
    }
}

const mapStateToProps = state => {
    return {
        // SingleMedia (Modal) state
        showInfo: state.selectedMedia.showInfo,

        // Search / Fetch state
        loadingSearch: state.search.loading,
        search: state.search,

        // Collections state
        status: state.collections.status,
    };
};

const mapDispatchToProps = dispatch => {
    return {
        // searchActions
        fetchMultiSearch: (query) => dispatch(actions.fetchMultiSearch(query)),
        setSearchText: (text) => dispatch(actions.search(text)),
        fetchFilteredMedia: (mediaType, filterType, page, selected) => dispatch(actions.fetchFilteredMedia(mediaType, filterType, page, selected)),
        currentlyViewing: () => dispatch(actions.currentlyViewing()),

        // selectedActions
        hideModal: () => dispatch(actions.hideModal()),
        preloadSelected: (pathname) => dispatch(actions.preloadSelected(pathname)),

        // collectionActions
        getCollectionFromFirestore: () => dispatch(actions.getCollectionFromFirestore()),
    };
};

export default connect(mapStateToProps, mapDispatchToProps)(withRouter(Content));