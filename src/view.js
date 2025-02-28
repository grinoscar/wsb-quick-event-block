/**
 * WordPress dependencies
 */
import { store, getContext } from '@wordpress/interactivity';
import axios from 'axios';

const { state } = store('wsb-event-block', {
	state: {
		get themeText() {
			return state.isDark ? state.darkText : state.lightText;
		},
	},
	actions: {
		addTitle: async (e) => {
			const context = getContext();
			context.eventName = e.target?.value;
		},
		addDescription: async (e) => {
			const context = getContext();
			context.eventDescription = e.target?.value;
		},
		addStartDate: async (e) => {
			const context = getContext();
			context.eventDate = e.target?.value;
		},
		addStartTime: async (e) => {
			const context = getContext();
			context.eventTime = e.target?.value;
		},
		saveEvent: () => {
			const context = getContext();
			context.isEventSaving = true;

			try {
				axios.post(`${context.site_url}tribe/events/v1/events`, // add /wp-json/ if actually site url
					{
						"title": context?.eventName || "test event 4",
						"description": context?.eventDescription || undefined,
						"start_date": `${context.eventDate} ${context?.eventTime || '22:00:00'}`,
						"end_date": `${context.eventDate} 23:59:59`,
						"all_day": false,
						"show_map": true,
						"show_map_link": true,
						// categories
						"categories": [10, 4],
						// tags
						"tags": [8, 12],
						// venue
						// "venue": {id: 2612}, ok this way too
						"venue": 2612,
					},
					{
						headers: {
							'Accept': 'application/json',
							'Content-Type': 'application/json',
							'X-WP-Nonce': context.nonce,
						}
					}
				).then(response => {
					const { data, status } = response;
					if (data) {
						context.eventId = data?.id;
						context.status = status;
						context.isEventSaving = false;
						context.didEventSaveSucceed = true;
					}
				}
				).catch(err => {
					// alert('failed ' + err?.status);
					console.log(JSON.stringify(err));
					context.eventId = 0;
					context.status = err?.status;
					context.isEventSaving = false;
					context.didEventSaveSucceed = false;
					context.errorMessage = err?.message || "something went wrong saving event."
					// may need axios interceptor
					return;
				}
				)
			} catch (e) {
				// do nothing.
			}
		},
	},
	callbacks: {
		buttonEnabled: () => {
			const { isEventSaving, isUserLoggedIn } = getContext();
			console.log(`isEventSaving: ${isEventSaving} isUserLoggedIn: ${isUserLoggedIn} returns: ${isEventSaving || !isUserLoggedIn}`);
			return isEventSaving || !isUserLoggedIn;
		},
		eventStatus: () => {
			const { isEventSaving } = getContext();
			console.log(`isEventSaving: ${isEventSaving}`);
		},
		loadTags: () => {
			const context = getContext();
			context.tagList = [];
			// http://wsb-local.local/wp-json/tribe/events/v1/tags
			context.callbacks.getAllData({ list: context.tagList, perPage: 5, nonce: context.nonce, siteUrl: context.site_url, urlLastPart: 'tags' });
		},
		loadCategories: () => {
			const context = getContext();
			context.categoryList = [];
			// http://wsb-local.local/wp-json/tribe/events/v1/categories
			context.callbacks.getAllData({ list: context.tagList, perPage: 5, nonce: context.nonce, siteUrl: context.site_url, urlLastPart: 'categories' });
		},
		loadVenues: () => {
			const context = getContext();
			context.venueList = [];
			// http://wsb-local.local/wp-json/tribe/events/v1/venues
			context.callbacks.getAllData({ list: context.tagList, perPage: 5, nonce: context.nonce, siteUrl: context.site_url, urlLastPart: 'venues' });
		},
		getAllData: async ({ list, perPage, nonce, siteUrl, urlLastPart }) => {
			const lastRetrievedLength = 0;
			do {
				const { data, status } = axios.get(
					`${siteUrl}tribe/events/v1/${urlLastPart}?per_page=${perPage}`,
					{
						headers: {
							'Accept': 'application/json',
							'X-WP-Nonce': context.nonce,
						}
					},
				);
				lastRetrievedLength = data.length;
				data.array.forEach(element => {
					list.push(element);
				});
			} while (lastRetrievedLength);
		},
	},
});
