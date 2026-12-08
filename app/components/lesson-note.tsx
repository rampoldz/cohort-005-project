import { useState } from "react";
import { useFetcher } from "react-router";
import { describeNoteDraft, type NoteDraft } from "~/modules/lesson-notes";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { NotebookPen, Lock } from "lucide-react";
import { cn, formatRelativeTime } from "~/lib/utils";

export function LessonNote({
  note,
}: {
  note: { body: string; updatedAt: string } | null;
}) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [body, setBody] = useState(note?.body ?? "");
  const isSaving = fetcher.state !== "idle";
  const error = fetcher.data?.error;
  const draft = describeNoteDraft(body);
  // The server stores the trimmed body, so compare trimmed: otherwise a note
  // saved with a trailing space reads "Unsaved changes" right after saving.
  const unchanged = body.trim() === (note?.body ?? "");

  return (
    <Card className="mb-8">
      <CardContent>
        <LessonNoteHeader />

        <fetcher.Form method="post" className="space-y-2">
          <input type="hidden" name="intent" value="save-note" />
          <Textarea
            name="body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            aria-label="Your notes"
            placeholder="Jot down what you want to remember from this lesson..."
            className="min-h-32 resize-y"
          />
          <div className="flex items-center gap-3">
            <Button
              type="submit"
              size="sm"
              disabled={isSaving || unchanged || !draft.canSave}
            >
              {isSaving ? "Saving..." : "Save note"}
            </Button>
            {error && <span className="text-sm text-destructive">{error}</span>}
            {!error && note && (
              <span
                suppressHydrationWarning
                className="text-xs text-muted-foreground"
              >
                {unchanged ? "Saved" : "Unsaved changes"} · last edited{" "}
                {formatRelativeTime(note.updatedAt)}
              </span>
            )}
            <DraftCounter draft={draft} />
          </div>
        </fetcher.Form>
      </CardContent>
    </Card>
  );
}

function LessonNoteHeader() {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1">
      <NotebookPen className="size-5 text-primary" />
      <h2 className="text-xl font-semibold">Your notes</h2>
      <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
        <Lock className="size-3" />
        Only you can see these
      </span>
    </div>
  );
}

function DraftCounter({ draft }: { draft: NoteDraft }) {
  return (
    <span
      className={cn(
        "ml-auto text-xs",
        draft.tooLong ? "text-destructive" : "text-muted-foreground"
      )}
    >
      {draft.length} / {draft.limit}
    </span>
  );
}
