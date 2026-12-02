import { part, plural, useGT, useMessages } from "gt-react-native";
import {
  AuthSettingsWriteScope,
  MOBILE_ALERT_DELAY_MINUTES,
  type MobileAlertDelayMinutes,
} from "@t3tools/contracts";
import { useRef, useState } from "react";

import { ListChoiceRow as SettingsChoiceRow } from "../../../components/ui/ListChoiceRow";
import { readEnvironmentScope, useEnvironmentsWithScope } from "../../../state/session";
import { useSettingsEnvironmentFilter } from "../settings-environment-filter";
import {
  managedSettingReason,
  planMobileScopedSettingsPatch,
  resolveMobileSettingsTargets,
  uniformMobileSetting,
} from "../settings-scoped-server";
import { useSettingsWriter } from "../useSettingsWriter";
import { MixedValuesLabel } from "./MixedValuesLabel";
import { SettingsSection } from "./SettingsSection";

export function MobileAlertDelaySection() {
  const gt = useGT();
  const m = useMessages();
  const { selectedTargets } = useSettingsEnvironmentFilter();
  const writableEnvironments = useEnvironmentsWithScope(selectedTargets, AuthSettingsWriteScope);
  const writeSettings = useSettingsWriter();
  const writeInFlight = useRef(false);
  const [pending, setPending] = useState(false);
  // Alert delay has no project override, so a project picked on another page does not apply here.
  const targets = resolveMobileSettingsTargets(selectedTargets, null);
  if (targets.length === 0) return null;

  const value = uniformMobileSetting(targets, "mobileAlertDelayMinutes");
  const managed = managedSettingReason(targets, ["mobileAlertDelayMinutes"], m);
  const disabled =
    pending ||
    managed !== undefined ||
    !targets.every((target) => writableEnvironments.has(target.environment.environmentId));
  const write = (minutes: MobileAlertDelayMinutes) => {
    if (
      writeInFlight.current ||
      !targets.every((target) =>
        readEnvironmentScope(target.environment.environmentId, AuthSettingsWriteScope),
      )
    )
      return;
    writeInFlight.current = true;
    setPending(true);
    void writeSettings(
      targets,
      planMobileScopedSettingsPatch(targets, false, { mobileAlertDelayMinutes: minutes }),
    ).finally(() => {
      writeInFlight.current = false;
      setPending(false);
    });
  };

  return (
    <SettingsSection
      title={gt`Alert phones about unread results`}
      footer={
        managed ??
        gt`Wait before alerting your phone about a finished or failed thread. Reading it on any device first skips the alert. Approvals and questions always alert immediately. Applies to every phone connected to the selected environments.`
      }
      trailing={!pending && value === null ? <MixedValuesLabel projectSelected={false} /> : null}
    >
      {MOBILE_ALERT_DELAY_MINUTES.map((minutes, index) => (
        <SettingsChoiceRow
          key={minutes}
          label={
            minutes === 0
              ? gt`Immediately`
              : gt`${plural({ minutes }, { one: part`After ${{ minutes }} minute`, other: part`After ${{ minutes }} minutes` })}`
          }
          selected={value === minutes}
          separated={index > 0}
          disabled={disabled}
          onPress={() => write(minutes)}
        />
      ))}
    </SettingsSection>
  );
}
