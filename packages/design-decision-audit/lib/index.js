import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  apply as skillFilesystemApply,
  Config as skillFilesystemConfig,
  inject as skillFilesystemInject,
  name as skillFilesystemName,
} from "@deepseek-ai/dsh-skill-filesystem";

export const name = "design-decision-audit";
export const inject = ["skills"];

const SkillFilesystem = {
  name: skillFilesystemName,
  inject: skillFilesystemInject,
  Config: skillFilesystemConfig,
  apply: skillFilesystemApply,
};

export function apply(ctx) {
  const skillsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "skills");
  ctx.plugin(SkillFilesystem, {
    providerName: "design-decision-audit",
    includeDefaultRoots: false,
    customSkillDirs: [skillsDir],
  });
}
