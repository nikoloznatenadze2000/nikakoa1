import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ScenePlayer } from "@/components/speaking/scene-player";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { recordingUrls } from "@/server/services/recordings";
import { SCENES, sceneClips } from "../../../../../../content/scenes";

export const metadata: Metadata = { title: "საუბრის სცენები" };

export default async function ScenePage({ params }: { params: Promise<{ id: string }> }) {
  const { profile } = await requireUser();
  const { id } = await params;
  const scene = SCENES.find((s) => s.id === id);
  if (!scene) notFound();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/speaking/scenes" className="text-primary underline-offset-4 hover:underline">საუბრის სცენები</Link>
      <div className="mt-3"><PageHeader title={`${scene.emoji} ${scene.titleKa}`} /></div>
      <ScenePlayer scene={scene} recordings={await recordingUrls(sceneClips(scene, profile.accent))} />
    </div>
  );
}
