import * as actionTypes from './actionTypes';
import { logAuthError } from '../../components/auth/authErrors';

export const signIn = ({ email, password }) => {
    return (dispatch, getState, { getFirebase }) => {
        const firebase = getFirebase();
        dispatch({
            type: actionTypes.LOGIN_START,
        });

        firebase.auth().signInWithEmailAndPassword(
            email,
            password,
        )
            .then((response) => {
                localStorage.setItem('userId', response.user.uid);
                dispatch({
                    type: actionTypes.LOGIN_SUCCESS,
                });
            })
            .catch((error) => {
                logAuthError(error);
                dispatch({
                    type: actionTypes.LOGIN_FAIL,
                    error,
                });
            });
        ;
    };
};

export const signOut = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('token');
    return (dispatch, getState, { getFirebase }) => {
        const firebase = getFirebase();

        // Return the promise so callers can wait until Firebase has cleared the session
        return firebase.auth().signOut()
            .then(() => {
                dispatch({
                    type: actionTypes.LOGOUT_SUCCESS,
                });
            })
            .catch((error) => {
                logAuthError(error);
            });
    };
};

export const signUp = ({ email, password, firstName, lastName }) => {
    return (dispatch, getState, { getFirebase, getFirestore }) => {
        dispatch({
            type: actionTypes.REGISTER_START,
        });

        const firebase = getFirebase();
        const firestore = getFirestore();

        firebase.auth().createUserWithEmailAndPassword(
            email,
            password,
        )
            .then((response) => {
                localStorage.setItem('userId', response.user.uid);
                // Return the write so a failure reaches the catch below
                return firestore.collection('users').doc(response.user.uid).set({
                    firstName,
                    lastName,
                    email,
                    initials: firstName[0] + lastName[0],
                    createdAt: Date.now(),
                });
            })
            .then(() => {
                dispatch({
                    type: actionTypes.REGISTER_SUCCESS,
                });
            })
            .catch((error) => {
                logAuthError(error);
                dispatch({
                    type: actionTypes.REGISTER_FAIL,
                    error,
                });
            });
    };
};

// Sends Firebase's password reset email. Returns the promise so the form can show the result.
export const sendPasswordReset = (email) => {
    return (dispatch, getState, { getFirebase }) => {
        return getFirebase().auth().sendPasswordResetEmail(email);
    };
};

export const clearError = () => {
    return (dispatch) => {
        dispatch({
            type: actionTypes.CLEAR_AUTH_ERROR,
        });
    };
};