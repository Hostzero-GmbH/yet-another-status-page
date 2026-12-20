import * as migration_20260112_063824 from './20260112_063824';
import * as migration_20260112_163613_split_email_sms_settings from './20260112_163613_split_email_sms_settings';
import * as migration_20260516_125650_add_maintenance_retention from './20260516_125650_add_maintenance_retention';
import * as migration_20260731_171745_add_api_key_strategy from './20260731_171745_add_api_key_strategy';
import * as migration_20260821_192600_add_localization_settings from './20260821_192600_add_localization_settings';
import * as migration_20261208_090000_add_reset_password_requested_at from './20261208_090000_add_reset_password_requested_at';
import * as migration_20261208_100000_add_users_sub from './20261208_100000_add_users_sub';
import * as migration_20261220_092823_composable_pages from './20261220_092823_composable_pages';
import * as migration_20261220_093907_incident_maintenance_templates from './20261220_093907_incident_maintenance_templates';
import * as migration_20261220_100209_optional_unsubscribe from './20261220_100209_optional_unsubscribe';
import * as migration_20261220_102824_notification_audiences from './20261220_102824_notification_audiences';
import * as migration_20261220_135731_incident_impact from './20261220_135731_incident_impact';

export const migrations = [
  {
    up: migration_20260112_063824.up,
    down: migration_20260112_063824.down,
    name: '20260112_063824',
  },
  {
    up: migration_20260112_163613_split_email_sms_settings.up,
    down: migration_20260112_163613_split_email_sms_settings.down,
    name: '20260112_163613_split_email_sms_settings',
  },
  {
    up: migration_20260516_125650_add_maintenance_retention.up,
    down: migration_20260516_125650_add_maintenance_retention.down,
    name: '20260516_125650_add_maintenance_retention',
  },
  {
    up: migration_20260731_171745_add_api_key_strategy.up,
    down: migration_20260731_171745_add_api_key_strategy.down,
    name: '20260731_171745_add_api_key_strategy',
  },
  {
    up: migration_20260821_192600_add_localization_settings.up,
    down: migration_20260821_192600_add_localization_settings.down,
    name: '20260821_192600_add_localization_settings',
  },
  {
    up: migration_20261208_090000_add_reset_password_requested_at.up,
    down: migration_20261208_090000_add_reset_password_requested_at.down,
    name: '20261208_090000_add_reset_password_requested_at',
  },
  {
    up: migration_20261208_100000_add_users_sub.up,
    down: migration_20261208_100000_add_users_sub.down,
    name: '20261208_100000_add_users_sub',
  },
  {
    up: migration_20261220_092823_composable_pages.up,
    down: migration_20261220_092823_composable_pages.down,
    name: '20261220_092823_composable_pages',
  },
  {
    up: migration_20261220_093907_incident_maintenance_templates.up,
    down: migration_20261220_093907_incident_maintenance_templates.down,
    name: '20261220_093907_incident_maintenance_templates',
  },
  {
    up: migration_20261220_100209_optional_unsubscribe.up,
    down: migration_20261220_100209_optional_unsubscribe.down,
    name: '20261220_100209_optional_unsubscribe',
  },
  {
    up: migration_20261220_102824_notification_audiences.up,
    down: migration_20261220_102824_notification_audiences.down,
    name: '20261220_102824_notification_audiences',
  },
  {
    up: migration_20261220_135731_incident_impact.up,
    down: migration_20261220_135731_incident_impact.down,
    name: '20261220_135731_incident_impact'
  },
];
