import React from 'react';
import { connect } from 'react-redux';

import './Cards.css';

// Components
import GridCards from '../View/GridCard/GridCards';
import Paginate from './Paginate/Paginate';


const Cards = ({
                   search: {
                       searchResult = [],
                       searchText,
                       searching,
                       totalResults,
                       mediaType,
                       displayTitle,
                       pagesTotal = 0,
                       loading,
                       error,
                   },
               }) => {
    const hasResults = searchResult.length > 0;
    // displayTitle is only set once a movie/tv list has loaded
    const listLoaded = Boolean(displayTitle);
    // 4xx from TMDB (e.g. a page number that doesn't exist) is not a connection problem
    const isClientError = error?.response?.status >= 400 && error?.response?.status < 500;

    // Heading: what is being shown. Nothing until there is something to describe.
    let heading = null;
    if (searching) {
        heading = hasResults
            ? <h6 className="currentyLoadedMedia">Results for '{searchText}' ({totalResults})</h6>
            : null;
    } else if (listLoaded) {
        heading = (
            <h6 className="currentyLoadedMedia uppercase">
                {mediaType === 'movie' ? `${displayTitle}s` : `${displayTitle} series`}
            </h6>
        );
    }

    // Empty and error states (only once loading has finished)
    let status = null;
    if (!loading && !hasResults) {
        if (error && !isClientError) {
            status = (
                <div className="cards-status" role="alert">
                    <i className="material-icons" aria-hidden="true">cloud_off</i>
                    <p className="cards-status-title">We couldn't load this list</p>
                    <p>Please check your internet connection and try again.</p>
                    <button type="button" className="btn z-depth-0 cards-status-retry" onClick={() => window.location.reload()}>
                        Try again
                    </button>
                </div>
            );
        } else if (searching) {
            status = (
                <div className="cards-status" role="status">
                    <i className="material-icons" aria-hidden="true">search_off</i>
                    <p className="cards-status-title">No results for '{searchText}'</p>
                    <p>Check the spelling or try a different title.</p>
                </div>
            );
        } else if (listLoaded || isClientError) {
            status = (
                <div className="cards-status" role="status">
                    <i className="material-icons" aria-hidden="true">movie_filter</i>
                    <p className="cards-status-title">Nothing to show here</p>
                    <p>Try another category or go back to the first page.</p>
                </div>
            );
        }
    }

    return (
        <section className="card-container-grid">
            <div className="row-1-cards-title">
                <div className="cards-title-info-container">
                    {heading}
                    <Paginate
                        pagesCount={pagesTotal}
                        containerClassName="paginate"/>
                </div>
            </div>
            {status || <GridCards fechedResults={searchResult}/>}
            <div className="row-3-paginate-last">
                <Paginate
                    pagesCount={pagesTotal}
                    containerClassName="paginateBottom"/>
            </div>
        </section>
    );
};

const mapStateToProps = state => {
    return {
        // search state
        search: state.search,
    };
};

export default connect(mapStateToProps)(Cards);
