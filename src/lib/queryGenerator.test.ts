import { describe, expect, it } from "vitest";
import {
  buildEncodedQueryString,
  generateEncodedScript,
  generateQueryScripts,
  generateStandardScript,
  type QueryConfig,
} from "./queryGenerator";

describe("queryGenerator", () => {
  it("generates standard GlideRecord script with equals, not-equals, activeOnly, orderBy, and limit", () => {
    const config: QueryConfig = {
      tableName: "incident",
      scriptType: "GlideRecord",
      activeOnly: true,
      conditions: [
        { field: "priority", operator: "=", value: "1" },
        { field: "state", operator: "!=", value: "7" },
      ],
      orderBy: "sys_created_on",
      limit: 50,
    };

    const output = generateStandardScript(config);

    expect(output).toContain("var gr = new GlideRecord('incident');");
    expect(output).toContain("gr.addActiveQuery();");
    expect(output).toContain("gr.addQuery('priority', '1');");
    expect(output).toContain("gr.addQuery('state', '!=', '7');");
    expect(output).toContain("gr.orderBy('sys_created_on');");
    expect(output).toContain("gr.setLimit(50);");
    expect(output).toContain("gr.query();");
    expect(output).toContain("while (gr.next()) {");
  });

  it("handles CONTAINS, STARTSWITH, ENDSWITH, IN, ISEMPTY, and ISNOTEMPTY operators", () => {
    const config: QueryConfig = {
      tableName: "cmdb_ci_server",
      scriptType: "GlideRecord",
      activeOnly: false,
      conditions: [
        { field: "os", operator: "CONTAINS", value: "Linux" },
        { field: "name", operator: "STARTSWITH", value: "prod-" },
        { field: "fqdn", operator: "ENDSWITH", value: ".internal" },
        { field: "sys_class_name", operator: "IN", value: "cmdb_ci_linux_server,cmdb_ci_unix_server" },
        { field: "decommissioned", operator: "ISEMPTY", value: "ignored" },
        { field: "ip_address", operator: "ISNOTEMPTY", value: "" },
      ],
    };

    const standard = generateStandardScript(config);
    expect(standard).not.toContain("addActiveQuery()");
    expect(standard).toContain("gr.addQuery('os', 'CONTAINS', 'Linux');");
    expect(standard).toContain("gr.addQuery('name', 'STARTSWITH', 'prod-');");
    expect(standard).toContain("gr.addQuery('fqdn', 'ENDSWITH', '.internal');");
    expect(standard).toContain(
      "gr.addQuery('sys_class_name', 'IN', 'cmdb_ci_linux_server,cmdb_ci_unix_server');"
    );
    expect(standard).toContain("gr.addNullQuery('decommissioned');");
    expect(standard).toContain("gr.addNotNullQuery('ip_address');");

    const encodedQuery = buildEncodedQueryString(config);
    expect(encodedQuery).toBe(
      "osLIKELinux^nameSTARTSWITHprod-^fqdnENDSWITH.internal^sys_class_nameINcmdb_ci_linux_server,cmdb_ci_unix_server^decommissionedISEMPTY^ip_addressISNOTEMPTY"
    );
  });

  it("ignores conditions with empty or whitespace-only field names", () => {
    const config: QueryConfig = {
      tableName: "em_alert",
      scriptType: "GlideRecord",
      activeOnly: false,
      conditions: [
        { field: "   ", operator: "=", value: "1" },
        { field: "", operator: "ISEMPTY", value: "" },
        { field: "severity", operator: "=", value: "1" },
      ],
    };

    const output = generateStandardScript(config);
    expect(output).toContain("gr.addQuery('severity', '1');");
    expect(output).not.toContain("addNullQuery");
    expect(buildEncodedQueryString(config)).toBe("severity=1");
  });

  it("generates GlideAggregate output with addAggregate('COUNT') and ga variable", () => {
    const config: QueryConfig = {
      tableName: "incident",
      scriptType: "GlideAggregate",
      activeOnly: true,
      conditions: [{ field: "assignment_group", operator: "ISNOTEMPTY", value: "" }],
    };

    const output = generateStandardScript(config);
    expect(output).toContain("var ga = new GlideAggregate('incident');");
    expect(output).toContain("ga.addActiveQuery();");
    expect(output).toContain("ga.addNotNullQuery('assignment_group');");
    expect(output).toContain("ga.addAggregate('COUNT');");
    expect(output).toContain("ga.query();");
    expect(output).toContain("while (ga.next()) {");
    expect(output).toContain("ga.getAggregate('COUNT')");
  });

  it("generates compact addEncodedQuery script and omits addEncodedQuery when unfiltered", () => {
    const filtered: QueryConfig = {
      tableName: "incident",
      scriptType: "GlideRecord",
      activeOnly: true,
      conditions: [{ field: "priority", operator: "=", value: "1" }],
      limit: 10,
    };

    const encodedScript = generateEncodedScript(filtered);
    expect(encodedScript).toContain("gr.addEncodedQuery('active=true^priority=1');");
    expect(encodedScript).toContain("gr.setLimit(10);");

    const unfiltered: QueryConfig = {
      tableName: "sys_user",
      scriptType: "GlideRecord",
      activeOnly: false,
      conditions: [],
    };

    const result = generateQueryScripts(unfiltered);
    expect(result.encodedQueryString).toBe("");
    expect(result.encoded).not.toContain("addEncodedQuery");
    expect(result.encoded).toContain("var gr = new GlideRecord('sys_user');");
  });

  it("escapes single quotes in table names, field names, and values", () => {
    const config: QueryConfig = {
      tableName: "incident",
      scriptType: "GlideRecord",
      activeOnly: false,
      conditions: [
        { field: "short_description", operator: "CONTAINS", value: "User's VPN" },
      ],
    };

    const result = generateQueryScripts(config);
    expect(result.standard).toContain("'User\\'s VPN'");
    expect(result.encoded).toContain(
      "gr.addEncodedQuery('short_descriptionLIKEUser\\'s VPN');"
    );
  });

  it("defaults empty tableName to 'incident' and ignores non-positive limits", () => {
    const config: QueryConfig = {
      tableName: "   ",
      scriptType: "GlideRecord",
      activeOnly: false,
      conditions: [],
      limit: 0,
    };

    const output = generateStandardScript(config);
    expect(output).toContain("var gr = new GlideRecord('incident');");
    expect(output).not.toContain("setLimit");
  });
});
