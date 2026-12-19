import React, { useEffect, useState } from "react";
import DateTimePicker from "@expo/ui/community/datetime-picker";

/** DateTimePickerModal — Android has no combined picker, so it chains the date and time dialogs. iOS uses DateTimePickerModal.ios.js. */
export default function DateTimePickerModal({
  open,
  date,
  onConfirm,
  onCancel,
}) {
  const [draft, setDraft] = useState(date);
  const [androidStep, setAndroidStep] = useState("date");

  useEffect(() => {
    if (open) {
      setDraft(date);
      setAndroidStep("date");
    }
  }, [open]);

  if (!open) return null;

  return (
    <DateTimePicker
      value={draft}
      mode={androidStep}
      onChange={(event, picked) => {
        if (event.type === "dismissed" || !picked) return onCancel();
        if (androidStep === "date") {
          setDraft(picked);
          return setAndroidStep("time");
        }
        onConfirm(picked);
      }}
    />
  );
}
