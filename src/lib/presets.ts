import type { QueryConfig } from "./queryGenerator";

export interface QueryPreset {
  id: string;
  name: string;
  description: string;
  config: QueryConfig;
}

export const QUERY_PRESETS: QueryPreset[] = [
  {
    id: "active-p1-incidents",
    name: "Active P1 Incidents",
    description: "High-priority active incidents not yet closed",
    config: {
      tableName: "incident",
      scriptType: "GlideRecord",
      activeOnly: true,
      conditions: [
        { id: "p1-1", field: "priority", operator: "=", value: "1" },
        { id: "p1-2", field: "state", operator: "!=", value: "7" },
      ],
      orderBy: "sys_created_on",
      limit: 50,
    },
  },
  {
    id: "linux-servers-prod",
    name: "Linux Servers in Production",
    description: "CMDB Linux servers with assigned IP addresses",
    config: {
      tableName: "cmdb_ci_server",
      scriptType: "GlideRecord",
      activeOnly: false,
      conditions: [
        { id: "srv-1", field: "os", operator: "CONTAINS", value: "Linux" },
        { id: "srv-2", field: "used_for", operator: "=", value: "Production" },
        { id: "srv-3", field: "ip_address", operator: "ISNOTEMPTY", value: "" },
      ],
      orderBy: "name",
      limit: 100,
    },
  },
  {
    id: "open-em-alerts",
    name: "Open Event Management Alerts",
    description: "Critical and major unclosed ITOM alerts",
    config: {
      tableName: "em_alert",
      scriptType: "GlideRecord",
      activeOnly: false,
      conditions: [
        { id: "em-1", field: "state", operator: "!=", value: "Closed" },
        { id: "em-2", field: "severity", operator: "IN", value: "1,2" },
        { id: "em-3", field: "acknowledged", operator: "=", value: "false" },
      ],
      orderBy: "sys_updated_on",
      limit: 25,
    },
  },
  {
    id: "incident-count-aggregate",
    name: "Active Incident Count",
    description: "GlideAggregate count of assigned active incidents",
    config: {
      tableName: "incident",
      scriptType: "GlideAggregate",
      activeOnly: true,
      conditions: [
        { id: "agg-1", field: "assignment_group", operator: "ISNOTEMPTY", value: "" },
      ],
      orderBy: "",
      limit: undefined,
    },
  },
  {
    id: "unassigned-changes",
    name: "Unassigned Normal Changes",
    description: "Active normal change requests missing an assignee",
    config: {
      tableName: "change_request",
      scriptType: "GlideRecord",
      activeOnly: true,
      conditions: [
        { id: "chg-1", field: "assigned_to", operator: "ISEMPTY", value: "" },
        { id: "chg-2", field: "type", operator: "=", value: "Normal" },
      ],
      orderBy: "sys_created_on",
      limit: 20,
    },
  },
];

export const COMMON_TABLES = [
  "incident",
  "cmdb_ci_server",
  "em_alert",
  "change_request",
  "sc_req_item",
  "sys_user",
];
