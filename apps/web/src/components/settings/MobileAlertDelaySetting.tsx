import {
  DEFAULT_SERVER_SETTINGS,
  MOBILE_ALERT_DELAY_MINUTES,
  type MobileAlertDelayMinutes,
} from "@t3tools/contracts";
import { msg, part, plural, useGT, useMessages } from "gt-react";
import { useState } from "react";

import { useEnvironments } from "../../state/environments";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "../ui/select";
import { SettingResetButton, SettingsRow } from "./settingsLayout";
import type { SettingsScopeSearch } from "./settingsScope";
import { SettingsScopeProvider, useSettingsScope } from "./SettingsScopeContext";
import { EnvironmentScopeMenu } from "./SettingsScopeSentence";
import { useSearchableSetting } from "./settingsSearch";
import {
  useScopedSettings,
  useScopedSettingsMixed,
  useUpdateScopedSettings,
} from "./useScopedSettings";

const delayLabel = (minutes: MobileAlertDelayMinutes) =>
  minutes === 0
    ? msg("Immediately")
    : msg`${plural({ minutes }, { one: part`After ${{ minutes }} minute`, other: part`After ${{ minutes }} minutes` })}`;

/** General hides the scope picker, so this row carries its own instead of using a hidden scope. */
export function MobileAlertDelaySetting() {
  const [search, setSearch] = useState<SettingsScopeSearch>({});
  return (
    <SettingsScopeProvider search={search} onChange={setSearch}>
      <MobileAlertDelayRow />
    </SettingsScopeProvider>
  );
}

function MobileAlertDelayRow() {
  const gt = useGT();
  const messages = useMessages();
  const setting = useSearchableSetting();
  const { environments } = useEnvironments();
  const { search, groups, connectedEnvironments, selectScope } = useSettingsScope();
  const delay = useScopedSettings((settings) => settings.mobileAlertDelayMinutes);
  const mixed = useScopedSettingsMixed(["mobileAlertDelayMinutes"]);
  const updateSettings = useUpdateScopedSettings();

  return (
    <SettingsRow
      serverScoped
      settingKeys={["mobileAlertDelayMinutes"]}
      {...setting("mobile-alert-delay")}
      description={gt`Wait before alerting your phone about a finished or failed thread. Reading it on any device first skips the alert. Approvals and questions always alert immediately. Requires ${{ product: "T3 Connect" }} on your phone.`}
      status={
        environments.length > 1 ? (
          <EnvironmentScopeMenu
            value={search}
            groups={groups}
            environments={environments}
            singleEnvironment={false}
            onChange={selectScope}
          />
        ) : null
      }
      resetAction={
        mixed || delay !== DEFAULT_SERVER_SETTINGS.mobileAlertDelayMinutes ? (
          <SettingResetButton
            ariaLabel={gt`Reset mobile alert delay to default`}
            onClick={() =>
              updateSettings({
                mobileAlertDelayMinutes: DEFAULT_SERVER_SETTINGS.mobileAlertDelayMinutes,
              })
            }
          />
        ) : null
      }
      control={
        <Select
          value={mixed ? null : delay}
          disabled={connectedEnvironments.length === 0}
          onValueChange={(value) => {
            if (value !== null) updateSettings({ mobileAlertDelayMinutes: value });
          }}
        >
          <SelectTrigger
            size="sm"
            className="w-full sm:w-56"
            aria-label={gt`Alert phones about unread results`}
          >
            <SelectValue>{mixed ? gt`Mixed` : messages(delayLabel(delay))}</SelectValue>
          </SelectTrigger>
          <SelectPopup align="end" alignItemWithTrigger={false}>
            {MOBILE_ALERT_DELAY_MINUTES.map((minutes) => (
              <SelectItem key={minutes} hideIndicator value={minutes}>
                {messages(delayLabel(minutes))}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      }
    />
  );
}
