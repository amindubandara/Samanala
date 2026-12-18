<?php
/**
 * config.php - central settings for the CEB data controller.
 * Keep this file out of public reach (the supplied .htaccess blocks it).
 * Better still: move it above public_html and change the require path in controller.php.
 */
date_default_timezone_set('Asia/Colombo');   // Sri Lanka time, so "5:00 AM" and "yesterday" are correct

// Database
$host     = 'www.samanalacomplex.lk';
$dbname   = 'samanal4_livedata';
$username = 'samanal4_data';
$password = 'samanal41679';

// Secret for web-cron URLs. CHANGE THIS to a long random value, then update the cPanel cron URL.
define('CRON_SECRET_TOKEN', 'samanal4_cron5am');

// CEB API login
define('CEB_API_USER', '099995');
define('CEB_API_PASS', 'admin@mcweb');
define('CEB_VERIFY_SSL', false);   // try true; if the CEB calls still work, leave it true

// Schedule / behaviour
define('DAILY_RUN_TIME', '05:00');   // shown on the dashboard as the next scheduled run
define('REFETCH_AFTER_SECONDS', 21600); // don't re-fetch a day's reservoir/energy more often than this (CEB allows 1 call / 60 min)
define('RETRY_DELAY_SECONDS', 5);    // wait between retries (multiplied by attempt number)

// Safety net: when a visitor opens the public dashboard after DAILY_RUN_TIME and today's data is
// still missing, the page quietly starts the fetch itself (at most once per gap below).
define('CONTROLLER_URL', 'https://samanalacomplex.lk/test/test/controller.php');
define('AUTO_TRIGGER_MIN_GAP', 1200);   // seconds between visitor-triggered attempts
