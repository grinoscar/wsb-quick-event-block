<?php
/**
 * PHP file to use when rendering the block type on the server to show on the front end.
 *
 * The following variables are exposed to the file:
 *     $attributes (array): The block attributes.
 *     $content (string): The block default content.
 *     $block (WP_Block): The block instance.
 *
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 */

$nonce = wp_create_nonce('wp_rest');
$user = wp_get_current_user();
$attributes = array(
	"nonce" => $nonce,
	'clickCounter' => 0,
	'site_url' => get_rest_url(),
	'status' => 0,
	'eventId' => 0,
	'eventName' => 'test event',
	'eventTime' => '17:30:00',
	'isEventSaving' => false,
	'didEventSaveSucceed' => true,
	'errorMessage' => '',
	'isUserLoggedIn' => $user->exists(),
	'tagList' => [],
	'categoryList' => [],
	'venueList' => [],
);

?>

<div data-wp-interactive="wsb-event-block" 
	data-wp-watch="callbacks.eventStatus"
	data-wp-init---load-venues="callbacks.loadVenues"
	data-wp-init---load-tags="callbacks.loadTags"
	data-wp-init---load-categories="callbacks.loadCategories"
  <?php echo wp_interactivity_data_wp_context($attributes) ?> 
>
	<!-- Title (aka event name) -->
	<label>Event name:</label><input data-wp-on--blur="actions.addTitle" />
	<br />
	<label>Event description/notes:</label><input data-wp-on--blur="actions.addDescription" />
	<!-- start date date picker -->
	<!-- start time time picker -->
	<br />
	<label>Start Date:</label><input data-wp-on--blur="actions.addStartDate" type="date"/>
	<br />
	<label>Start Time:</label><input data-wp-on--blur="actions.addStartTime" type="time"/>
	<!--<select></select> --> <!-- for venue(single), tags(multi), categories(multi) -->														
	<!-- description (extended text, if empty do not send to API) -->
	<!-- venue (combo box) (add venue????) -->
	<br />
	<label>Venue:</label>
	<select id="venue-select" data-wp-on--change="actions.addVenue">
		<option value="">None</option>
		<template data-wp-each="context.venueList">
			<option data-wp-bind--value="context.item.id" data-wp-text="context.item.venue"></option>
		</template>
	</select>
	<!-- categories (combo box/drop down multi-select) -->
	<br />
	<label>Categories:</label>
	<select multiple data-wp-on--change="actions.updateCategories">
		<template data-wp-each="context.categoryList">
			<option data-wp-bind--value="context.item.id" data-wp-text="context.item.name"></option>
		</template>
	</select>
	<!-- tags (combo box/drop down multi-select) -->
	<br />
	<label>Tags:</label>
	<select multiple data-wp-on--change="actions.updateTags">
		<template data-wp-each="context.tagList">
			<option data-wp-bind--value="context.item.id" data-wp-text="context.item.name"></option>
		</template>
	</select>
	<!-- all_day (remove start time? add end_date?) -->
	<!-- end_date -->
	<!-- end_time -->

	<!-- OSM location? -->

	<!-- recurrence to automate board meetings? -->

	<br />
	<!-- disable save button when user not logged in -->
	<button data-wp-bind--disabled="callbacks.buttonEnabled" data-wp-on--click="actions.saveEvent">Save Event</button>

	<div data-wp-bind--hidden="context.didEventSaveSucceed" data-wp-text="context.errorMessage" style="{color: red}"></div>
</div>

