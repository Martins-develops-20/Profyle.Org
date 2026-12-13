import { ResumeEditorWorkspace } from "@/components/editor/ResumeEditorWorkspace";

export default async function EditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ResumeEditorWorkspace resumeId={id} />;
}
