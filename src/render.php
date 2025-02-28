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
	data-wp-init--load-tags="callbacks.loadTags"
	data-wp-init--load-categories="callbacks.loadCategories"
	data-wp-init--load-venues="callbacks.loadVenues"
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
	<ul>
		<template data-wp-each="context.venueList" data-wp-each-key="context.id">
			<li data-id="context.id" data-wp-text="context.name"></li>
		</template>
	</ul>
	<!-- categories (combo box/drop down multi-select) -->
	<!-- tags (combo box/drop down multi-select) -->
	<!-- all_day (remove start time? add end_date?) -->
	<!-- end_date -->
	<!-- end_time -->

	<!-- OSM location? -->

	<!-- recurrence to automate board meetings? -->

	<br />
	<!-- disable save button when user not logged in -->
	<button data-wp-bind--disabled="callbacks.buttonEnabled" data-wp-on--click="actions.saveEvent">Save Event</button>
	<br />
	<span data-wp-text="context.eventId"></span>
	<span data-wp-text="context.status"></span>

	<div data-wp-bind--hidden="context.didEventSaveSucceed" data-wp-text="context.errorMessage"></div>
</div>

