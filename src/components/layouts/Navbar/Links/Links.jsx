import React from 'react';
import { NavLink } from 'react-router-dom';
import { connect } from 'react-redux';

import * as actions from '../../../../store/actions';
import { pagePath } from '../../../helpers/paths';

// Combined links
const Links = ({ uid, initials, toggleSideMenu, signOut, search }) => {
    return (
        uid
            ? (
                <SignedInLinks
                    toggleSideMenu={toggleSideMenu}
                    initials={initials}
                    signOut={signOut}
                    search={search}/>
            )
            : <SignedOutLinks toggleSideMenu={toggleSideMenu}/>
    );
};


// Inner Component SignOutLinks
const SignedOutLinks = ({ toggleSideMenu }) => {
    return (
        <React.Fragment>
            <li className="signup" onClick={toggleSideMenu}><NavLink to="/signup"
                                                                     className={({ isActive }) => isActive ? 'activeNavLinks' : undefined}>Signup</NavLink>
            </li>
            <li className="signin" onClick={toggleSideMenu}><NavLink to="/signin"
                                                                     className={({ isActive }) => isActive ? 'activeNavLinks' : undefined}>Signin</NavLink>
            </li>
        </React.Fragment>
    );
};


// Inner Component SignedInLinks
const SignedInLinks = ({
                           initials, signOut, toggleSideMenu,
                           search: { searchText, mediaType, filterType, currentPage, searching },
                       }) => {

    // Wait for Firebase to finish signing out, then do a full load of the home list
    // (Movie > Now Playing) to reset app state. Navigating earlier can cancel the sign out.
    const signOutCleanState = () => {
        signOut().finally(() => window.location.assign(pagePath('movie', 'now_playing', 1)));
    };

    let pathToDisplay = searching ? `/search=${searchText}` : pagePath(mediaType, filterType, currentPage);

    return (
        <React.Fragment>
            <li className={'logout'}>
                <button
                    type="button"
                    className="nav-button"
                    onClick={() => {
                        // toggleSideMenu is only passed from the mobile side menu
                        toggleSideMenu?.();
                        signOutCleanState();
                    }}>
                    Log Out
                </button>
            </li>
            <li className={'initials'} onClick={toggleSideMenu}>
                <NavLink to={pathToDisplay}
                         className={'btn btn-floating pink lighten-1'}>
                    {initials}
                </NavLink>
            </li>
        </React.Fragment>
    );
};

const mapStateToProps = (state) => {
    return {
        // auth state
        uid: state.firebase.auth.uid,

        // firebase state
        initials: state.firebase.profile.initials,

        // search state
        search: state.search,
    };
};

const mapDispatchToProps = dispatch => {
    return {
        signOut: () => dispatch(actions.signOut()),
    };
};

export default connect(mapStateToProps, mapDispatchToProps)(Links);