import * as actionTypes from './actionTypes'
import { getJson } from '../../configs/http'

import MovieDB from '../../configs/ApiMovies'

export const search = searchText => {
  return {
    type: actionTypes.SEARCH,
    searchText: searchText
  };
};

export const fetchStart = () => {
  return {
    type: actionTypes.FETCH_SEARCH_START
  };
};

export const fetchSearchSuccess = (searchResult, selected) => {
  return {
    type: actionTypes.FETCH_SEARCH_SUCCESS,
    searchResult: searchResult.results,
    pagesTotal: searchResult.total_pages,
    selected: selected,
    page: searchResult.page,
    totalResults: searchResult.total_results
  };
};

export const fetchFail = (error) => {
  return {
    type: actionTypes.FETCH_SEARCH_FAIL,
    error: error
  };
};

export const fetchMultiSearch = (query, pageNumber = 1, selectedPage = 0) => {
  return dispatch => {
    dispatch(fetchStart());
    getJson(`${MovieDB.API_MultiSearch}/multi?api_key=${MovieDB.API_KEY}&language=en-US&query=${encodeURIComponent(query)}&page=${pageNumber}&include_adult=true`)
      .then(res => {
        dispatch(fetchSearchSuccess(res.data, selectedPage));
      })
      .catch(error => {
        dispatch(fetchFail(error));
      });
  }
}


// Fetch Filtered Media actions
export const fetchFilteredMediaStart = () => {
  return {
    type: actionTypes.FETCH_FILTERED_RESULTS_START,
  };
};

export const fetchFilteredMediaSuccess = (searchResult, mediaType, filterType, page, selected) => {
  return {
    type: actionTypes.FETCH_FILTERED_RESULTS_SUCCESS,
    searchFilteredResult: searchResult,
    mediaType,
    filterType,
    page,
    selected
  };
};

export const fetchFilteredMediaFail = (error) => {
  return {
    type: actionTypes.FETCH_FILTERED_RESULTS_FAIL,
    error: error
  };
};

// "newest" is not a TMDB list: build it from discover, newest release first.
// A minimum vote count filters out the spam/placeholder entries TMDB gets every day.
const NEWEST_MIN_VOTES = 10;
const RELEASE_DATE_FIELD = { movie: 'primary_release_date', tv: 'first_air_date' };

const filteredMediaUrl = (mediaType, filterType, page) => {
    const common = `api_key=${MovieDB.API_KEY}&language=en-US&page=${page}`;
    if (filterType === 'newest') {
        const dateField = RELEASE_DATE_FIELD[mediaType];
        const today = new Date().toISOString().slice(0, 10);
        return `${MovieDB.API_V3}/discover/${mediaType}?${common}&sort_by=${dateField}.desc`
            + `&${dateField}.lte=${today}&vote_count.gte=${NEWEST_MIN_VOTES}&include_adult=false`;
    }
    return `${MovieDB.API_V3}/${mediaType}/${filterType}?${common}`;
};

export const fetchFilteredMedia = (mediaType, filterType, page = 1, selected = 0) => {
  return dispatch => {
    dispatch(fetchFilteredMediaStart());
    getJson(filteredMediaUrl(mediaType, filterType, page))
      .then(res => {
        dispatch(fetchFilteredMediaSuccess(res.data, mediaType, filterType, page, selected));
      })
      .catch(error => {
        dispatch(fetchFilteredMediaFail(error));
      });
  }
}

// check current user state
export const currentlyViewing = () => {
  return {
    type: actionTypes.CURRENTLY_VIEWING,
  };
};

export const clearSearchingState = () => {
  return {
    type: actionTypes.CLEAR_SEARCH_STATE,
  }
}