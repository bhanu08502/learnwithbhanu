/**
 * Topic categories written as lesson packs, in the order they appear on the
 * Topics page (before the original categories). Add new packs here.
 */
import type { LessonPack } from './pack';
import { cloudFundamentals, linux, networking, git } from './foundations';
import { iam, cloudNetworking, cloudCompute, cloudStorage } from './cloud-services';
import { observability, finops } from './operations';

export const lessonPacks: LessonPack[] = [
  cloudFundamentals,
  linux,
  networking,
  git,
  iam,
  cloudNetworking,
  cloudCompute,
  cloudStorage,
  observability,
  finops,
];
