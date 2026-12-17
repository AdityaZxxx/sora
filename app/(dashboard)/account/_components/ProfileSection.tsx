"use client";

import { Camera, Pencil, Trash2 } from "lucide-react";
import { type ChangeEvent, useActionState, useRef, useState } from "react";
import { toast } from "sonner";

import { FormActionErrors } from "@/components/FormActionErrors";
import { FormSubmitButton } from "@/components/FormSubmitButton";
import MiddleEllipsis from "@/components/MiddleEllipsis";
import { useSession } from "@/components/providers/SessionProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSignOut } from "@/components/use-sign-out";
import { useMediaQuery } from "@/hooks/use-media-query";
import { AVATAR_CONTENT_TYPES, AVATAR_MAX_BYTES } from "@/lib/avatar-rules";
import {
  initialFormActionState,
  type FormActionState,
} from "@/lib/form-action";
import { initials } from "@/lib/initials";

import { removeAvatarForm, updateDisplayNameForm } from "../_actions/profile";
import AvatarCropDialog from "./AvatarCropDialog";

export default function ProfileSection() {
  const { data: session, refetch } = useSession();
  const signOut = useSignOut();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameSheetOpen, setNameSheetOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [cropSource, setCropSource] = useState<string | null>(null);

  const name = session?.user.name ?? "";
  const image = session?.user.image ?? undefined;
  const hasUploadedAvatar = image?.startsWith("/api/avatars/") ?? false;

  const submitName = async (
    previous: FormActionState,
    formData: FormData,
  ): Promise<FormActionState> => {
    const result = await updateDisplayNameForm(previous, formData);
    if (result.status === "error") {
      toast.error(result.message || "Unable to update your name");
      return result;
    }
    toast.success(result.message);
    void refetch();
    setEditingName(false);
    setNameSheetOpen(false);
    return result;
  };

  const submitRemove = async (
    previous: FormActionState,
    formData: FormData,
  ): Promise<FormActionState> => {
    const result = await removeAvatarForm(previous, formData);
    if (result.status === "error") {
      toast.error(result.message || "Unable to remove your avatar");
      return result;
    }
    toast.success(result.message);
    void refetch();
    return result;
  };

  const [nameState, nameAction] = useActionState(
    submitName,
    initialFormActionState,
  );
  const [removeState, removeAction] = useActionState(
    submitRemove,
    initialFormActionState,
  );

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (
      file.size > AVATAR_MAX_BYTES ||
      !AVATAR_CONTENT_TYPES.includes(file.type)
    ) {
      toast.error("Choose a PNG, JPEG or WebP image under 2 MB");
      return;
    }
    const reader = new FileReader();
    reader.addEventListener("load", () => setCropSource(String(reader.result)));
    reader.readAsDataURL(file);
  }

  function closeCrop() {
    setCropSource(null);
  }

  function openNameEditor() {
    setDraftName(name);
    if (isDesktop) {
      setEditingName(true);
    } else {
      setNameSheetOpen(true);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Profile</CardTitle>
          <CardDescription>How Sora knows you</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Avatar className="size-18">
              <AvatarImage src={image} alt={`${name}'s avatar`} />
              <AvatarFallback className="text-base">
                {initials(name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-1.5">
              {editingName ? (
                <form action={nameAction} className="min-w-0 space-y-1.5">
                  <label htmlFor="profile-name" className="sr-only">
                    Name
                  </label>
                  <div className="flex h-9 min-w-0 items-center gap-2">
                    <Input
                      id="profile-name"
                      name="name"
                      value={draftName}
                      onChange={(event) => setDraftName(event.target.value)}
                      maxLength={50}
                      className="min-w-0 flex-1"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="shrink-0"
                      onClick={() => setEditingName(false)}
                    >
                      Cancel
                    </Button>
                    <FormSubmitButton size="sm" className="shrink-0">
                      Save
                    </FormSubmitButton>
                  </div>
                  {nameState.status === "error" &&
                  nameState.fieldErrors.name ? (
                    <p role="alert" className="text-sm text-destructive">
                      {nameState.fieldErrors.name}
                    </p>
                  ) : null}
                </form>
              ) : (
                <div className="flex h-9 min-w-0 items-center gap-1">
                  <p className="min-w-0 flex-1 truncate font-medium">
                    {name || "Your name"}
                  </p>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="shrink-0"
                          aria-label="Edit name"
                          onClick={openNameEditor}
                        >
                          <Pencil
                            className="size-4"
                            strokeWidth={2}
                            absoluteStrokeWidth
                            data-icon="inline-start"
                          />
                        </Button>
                      }
                    />
                    <TooltipContent>Edit name</TooltipContent>
                  </Tooltip>
                </div>
              )}
              <div className="space-y-1">
                <label
                  htmlFor="profile-email"
                  className="text-xs text-muted-foreground"
                >
                  Email
                </label>
                <output
                  id="profile-email"
                  aria-describedby="profile-email-hint"
                  className="flex h-9 w-full min-w-0 items-center overflow-hidden rounded-md border border-input bg-muted/30 px-2.5 text-sm text-muted-foreground shadow-xs dark:bg-input/30"
                >
                  <MiddleEllipsis text={session?.user.email ?? ""} />
                </output>
                <p
                  id="profile-email-hint"
                  className="text-xs text-muted-foreground"
                >
                  Your email address cannot be changed.
                </p>
              </div>
              <FormActionErrors state={removeState} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera
                className="size-4"
                strokeWidth={2}
                absoluteStrokeWidth
                data-icon="inline-start"
              />
              Change avatar
            </Button>
            {hasUploadedAvatar ? (
              <form action={removeAction}>
                <FormSubmitButton
                  variant="ghost"
                  size="sm"
                  pendingLabel="Removing"
                >
                  <Trash2
                    className="size-4"
                    strokeWidth={2}
                    absoluteStrokeWidth
                    data-icon="inline-start"
                  />
                  Remove
                </FormSubmitButton>
              </form>
            ) : null}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={onFileChange}
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Authentication</CardTitle>
          <CardDescription>Your current sign-in</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            Signed in with email and password or a linked provider.
          </p>
          <Button variant="outline" onClick={signOut}>
            Sign out
          </Button>
        </CardContent>
      </Card>
      {cropSource ? (
        <AvatarCropDialog source={cropSource} onClose={closeCrop} />
      ) : null}
      <Drawer open={nameSheetOpen} onOpenChange={setNameSheetOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Edit name</DrawerTitle>
            <DrawerDescription>
              Update the name shown on your profile.
            </DrawerDescription>
          </DrawerHeader>
          <form action={nameAction} className="flex min-h-0 flex-1 flex-col">
            <div className="space-y-1.5 px-4 pb-4">
              <label
                htmlFor="profile-name-sheet"
                className="text-sm font-medium"
              >
                Name
              </label>
              <Input
                id="profile-name-sheet"
                name="name"
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                maxLength={50}
              />
              {nameState.status === "error" && nameState.fieldErrors.name ? (
                <p role="alert" className="text-sm text-destructive">
                  {nameState.fieldErrors.name}
                </p>
              ) : null}
            </div>
            <DrawerFooter className="flex-row justify-end gap-2 pt-0">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setNameSheetOpen(false)}
              >
                Cancel
              </Button>
              <FormSubmitButton className="min-w-20">Save</FormSubmitButton>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
