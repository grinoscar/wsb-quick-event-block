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
		getAllData: async ({ list, perPage, nonce, siteUrl, urlLastPart }) => {
			let lastRetrievedLength = 0;
			let currentPage = 0;
			let totalPages = 0;
			do {
				currentPage++;
				try {
					const { data, status } = await axios.get(
						`${siteUrl}tribe/events/v1/${urlLastPart}?per_page=${perPage}&page=${currentPage}`,
						{
							headers: {
								'Accept': 'application/json',
								'X-WP-Nonce': nonce,
							}
						},
					);
					lastRetrievedLength = data[urlLastPart]?.length;
					totalPages = data?.total_pages;
					data[urlLastPart].forEach(element => {
						list.push(element);
					});
				} catch (e) {
					console.log(`Error in ${siteUrl}tribe/events/v1/${urlLastPart}?per_page=${perPage}&page=${currentPage} nonce defined: ${!!nonce}`);
					console.log(e.message);
					list.push({ id: 0, name: `Error loading ${urlLastPart} page ${currentPage}` });
					// alert('failed ' + err?.status);
					console.log(JSON.stringify(e));
					context.eventId = 0;
					context.status = e?.status;
					context.isEventSaving = false;
					context.didEventSaveSucceed = false;
					context.errorMessage = `error ${e?.message}, loading ${urlLastPart}.` || `something went wrong loading ${urlLastPart}.`
					throw e;
				}
			} while (currentPage < totalPages);
			// console.log(JSON.stringify(list));
			// alert('done loading venues');
		},
	},
	actions: {
		addTitle: (e) => {
			const context = getContext();
			context.eventName = e.target?.value;
		},
		addDescription: (e) => {
			const context = getContext();
			context.eventDescription = e.target?.value;
		},
		addStartDate: (e) => {
			const context = getContext();
			context.eventDate = e.target?.value;
		},
		addStartTime: (e) => {
			const context = getContext();
			context.eventTime = e.target?.value;
		},
		addVenue: (e) => {
			const context = getContext();
			context.venueId = e.target?.value || parseInt(e.target?.value);
		},
		updateCategories: (e) => {
			const context = getContext();
			const optArray = Array.from(e.target?.options); // or spread as [... e.target.options]
			context.categoriesSelected = optArray.filter(elem => elem.selected).map(({ value }) => parseInt(value, 10));
		},
		updateTags: (e) => {
			const context = getContext();
			const optArray = Array.from(e.target?.options); // or spread as [... e.target.options]
			context.tagsSelected = optArray.filter(elem => elem.selected).map(({ value }) => parseInt(value, 10));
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
						"categories": context?.categoriesSelected,
						// tags
						"tags": context?.tagsSelected,
						// venue
						// "venue": {id: 2612}, ok this way too
						"venue": context?.venueId,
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
		onInit: () => {
			const context = getContext();
			console.log(`onInit context: ${JSON.stringify(context)}`);
		},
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
			// alert('loadTags')
			// console.log(context);
			context.tagList = [];
			// http://wsb-local.local/wp-json/tribe/events/v1/tags
			state.getAllData({ list: context.tagList, perPage: 5, nonce: context.nonce, siteUrl: context.site_url, urlLastPart: 'tags' });
		},
		loadCategories: () => {
			const context = getContext();
			context.categoryList = [];
			// http://wsb-local.local/wp-json/tribe/events/v1/categories
			state.getAllData({ list: context.categoryList, perPage: 5, nonce: context.nonce, siteUrl: context.site_url, urlLastPart: 'categories' });
		},
		loadVenues: () => {
			const context = getContext();
			// alert('loadVenues');
			console.log(`Loading venues ${JSON.stringify(context)}`);
			context.venueList = [];
			// http://wsb-local.local/wp-json/tribe/events/v1/venues
			state.getAllData({ list: context.venueList, perPage: 5, nonce: context.nonce, siteUrl: context.site_url, urlLastPart: 'venues' });
			// if (!context?.venueList?.length) {
			// 	console.log(`No venues found, adding placeholder`);
			// 	context.venueList.push({ id: 99999, name: 'No venues found' });
			// }
			console.log(`Venues loaded: ${JSON.stringify(context.venueList)}`);
		},
	},
});
