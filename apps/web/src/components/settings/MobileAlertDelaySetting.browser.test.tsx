import { PrimaryConnectionTarget } from "@t3tools/client-runtime/connection";
import { EnvironmentId, ProjectId, ServerConfig } from "@t3tools/contracts";
import { DEFAULT_CLIENT_SETTINGS } from "@t3tools/contracts/settings";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import { AsyncResult } from "effect/reactivity";
import { expect, it, vi } from "vite-plus/test";

import { render } from "../../../test/render";
import "../../index.css";
import { buildSidebarProjectSnapshots } from "../../sidebarProjectGrouping";
import type { EnvironmentPresentation } from "../../state/environments";
import type { Project } from "../../types";

const environmentId = EnvironmentId.make("alert-desk");
const config = Schema.decodeSync(ServerConfig)({
  environment: {
    environmentId,
    label: "Desk",
    platform: { os: "linux", arch: "x64" },
    serverVersion: "1.0.0",
    orchestrationProtocolVersion: 2,
    capabilities: {},
  },
  auth: {
    policy: "loopback-browser",
    bootstrapMethods: ["one-time-token"],
    sessionMethods: ["browser-session-cookie"],
    sessionCookieName: "t3_session",
  },
  cwd: "/workspace/desk",
  keybindingsConfigPath: "/workspace/keybindings.json",
  keybindings: [],
  issues: [],
  providers: [],
  availableEditors: [],
  observability: {
    logsDirectoryPath: "/workspace/logs",
    localTracingEnabled: false,
    otlpTracesEnabled: false,
    otlpMetricsEnabled: false,
  },
  settings: {},
});
const environments: EnvironmentPresentation[] = [
  {
    environmentId,
    label: "Desk",
    displayUrl: "http://localhost:12345",
    relayManaged: false,
    entry: {
      target: new PrimaryConnectionTarget({
        environmentId,
        label: "Desk",
        httpBaseUrl: "http://localhost:12345",
        wsBaseUrl: "ws://localhost:12345/ws",
      }),
      profile: Option.none(),
      enabled: true,
    },
    connection: { phase: "connected", error: null, traceId: null },
    refusedRouteIds: [],
    serverConfig: config,
  },
];
const laptopId = EnvironmentId.make("alert-laptop");
environments.push({
  ...environments[0]!,
  environmentId: laptopId,
  label: "Laptop",
  displayUrl: "http://localhost:12346",
  entry: {
    ...environments[0]!.entry,
    target: new PrimaryConnectionTarget({
      environmentId: laptopId,
      label: "Laptop",
      httpBaseUrl: "http://localhost:12346",
      wsBaseUrl: "ws://localhost:12346/ws",
    }),
  },
});
const { updateSettings } = vi.hoisted(() => ({ updateSettings: vi.fn() }));
const projects: Project[] = [
  {
    id: ProjectId.make("desk-project"),
    environmentId,
    title: "Desk project",
    workspaceRoot: "/workspace/desk",
    repositoryIdentity: null,
    defaultModelSelection: null,
    scripts: [],
    createdAt: "2026-11-14T00:00:00.000Z",
    updatedAt: "2026-11-14T00:00:00.000Z",
  },
];

vi.mock(import("../../state/environments"), async (original) => ({
  ...(await original()),
  useEnvironments: () => ({
    isReady: true,
    networkStatus: "online" as const,
    environments,
    presentationById: new Map(),
  }),
  usePrimaryEnvironmentId: () => environmentId,
  usePrimaryEnvironment: () => environments[0]!,
  readEnvironment: (id: EnvironmentId) =>
    environments.find((environment) => environment.environmentId === id) ?? null,
}));
vi.mock(import("../../state/session"), async (original) => ({
  ...(await original()),
  useEnvironmentScope: () => true,
  useEnvironmentsWithScope: () => new Set([environmentId, laptopId]),
  readEnvironmentScope: () => true,
}));
vi.mock(import("../../state/use-atom-command"), async (original) => ({
  ...(await original()),
  useAtomCommand: (() => updateSettings) as never,
}));
vi.mock(import("../../state/entities"), async (original) => ({
  ...(await original()),
  useProjects: () => projects,
  useServerConfigs: () =>
    new Map([
      [environmentId, config],
      [laptopId, config],
    ]),
}));

import { MobileAlertDelaySetting } from "./MobileAlertDelaySetting";
import { SettingsScopeProvider } from "./SettingsScopeContext";

const [group] = buildSidebarProjectSnapshots({
  projects,
  settings: DEFAULT_CLIENT_SETTINGS,
  primaryEnvironmentId: environmentId,
  resolveEnvironmentLabel: () => "Desk",
});

it("saves to the environments its own menu selects, not the hidden page scope", async () => {
  updateSettings.mockImplementation(async () => AsyncResult.success(config.settings));
  await using screen = await render(
    <SettingsScopeProvider
      deviceOnly
      search={{ project: group!.projectKey, machine: environmentId }}
      onChange={() => {}}
    >
      <MobileAlertDelaySetting />
    </SettingsScopeProvider>,
    { router: "/settings/general" },
  );
  const choose = async (label: string) => {
    await screen.getByRole("combobox", { name: "Alert phones about unread results" }).click();
    await screen.getByRole("option", { name: label }).click();
  };
  const savedTo = () => updateSettings.mock.calls.map(([request]) => request.environmentId);

  await choose("After 5 minutes");
  await expect.poll(savedTo).toEqual([environmentId, laptopId]);

  updateSettings.mockClear();
  await screen.getByRole("button", { name: "Environment scope: All environments" }).click();
  await screen.getByRole("menuitemradio", { name: /Laptop/ }).click();
  await choose("After 10 minutes");
  await expect.poll(savedTo).toEqual([laptopId]);
});
