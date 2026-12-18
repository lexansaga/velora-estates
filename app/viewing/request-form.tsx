"use client";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState, useRef } from "react";
import { homes, photo } from "../residences";
function tomorrow() {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}
export default function RequestForm() {
  const slug = useSearchParams().get("home");
  const [home, setHome] = useState(() => homes.find((h) => h.slug === slug));
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = e.currentTarget.elements;
    const get = (name: string) => fields.namedItem(name) as HTMLInputElement;
    const invalid: Record<string, string> = {};
    if (!home) invalid.residence = "Choose a residence.";
    if (!get("visitor").value.trim()) invalid.visitor = "Enter your full name.";
    if (!get("email").validity.valid)
      invalid.email = "Enter a valid email address.";
    if (!get("date").value || get("date").value < tomorrow())
      invalid.date = "Choose a date after today.";
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) {
      get(first).focus();
      return;
    }
    setPreview(
      `${get("visitor").value.trim()} (${get("email").value}) — ${home?.name}, ${get("date").value}, ${get("time").value} (${home?.zone}).`,
    );
    dialog.current?.showModal();
  }
  function attrs(name: string) {
    return {
      name,
      required: true,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? name + "-error" : undefined,
    };
  }
  function message(name: string) {
    return (
      errors[name] && (
        <span className="error" role="alert" id={name + "-error"}>
          {errors[name]}
        </span>
      )
    );
  }
  const shown = home ?? homes[1];
  return (
    <section className="wrap content split viewing">
      <figure>
        <div className="relative aspect-[55/64]">
          <Image
            src={photo(shown, 2)}
            alt={`${shown.name} dining room`}
            fill
            sizes="(min-width:900px) 40vw, 120px"
            loading="eager"
          />
        </div>
        <figcaption>
          <h2 className="my-5">{shown.name}</h2>
          <p className="label">{shown.place}</p>
        </figcaption>
      </figure>
      <div>
        <p className="label">Local demonstration</p>
        <h1>Private viewing</h1>
        <p className="muted">
          Use sample details only. Choose a future date to preview your request.
        </p>
        <form
          ref={form}
          noValidate
          onSubmit={submit}
          onChange={(e) => {
            const name = e.target.getAttribute("name") ?? "";
            setErrors({ ...errors, [name]: "" });
          }}
          autoComplete="off"
        >
          <label className="col-span-full">
            Residence
            <select
              {...attrs("residence")}
              value={home?.slug ?? ""}
              onChange={(e) =>
                setHome(homes.find((h) => h.slug === e.target.value))
              }
            >
              <option value="">Choose residence</option>
              {homes.map((h) => (
                <option key={h.id} value={h.slug}>
                  {h.name}
                </option>
              ))}
            </select>
            {message("residence")}
          </label>
          <label>
            Full name
            <input
              {...attrs("visitor")}
              placeholder="Your name"
              maxLength={100}
            />
            {message("visitor")}
          </label>
          <label>
            Email
            <input
              {...attrs("email")}
              type="email"
              placeholder="you@example.com"
              maxLength={254}
            />
            {message("email")}
          </label>
          <label>
            Preferred date
            <input {...attrs("date")} type="date" min={tomorrow()} />
            {message("date")}
          </label>
          <label>
            Time of day
            <select name="time">
              <option>Any time</option>
              <option>Morning</option>
              <option>Afternoon</option>
              <option>Evening</option>
            </select>
            <span className="zone">{home?.zone}</span>
          </label>
          <div className="col-span-full">
            <p className="muted mb-6">
              Demo only. Nothing is sent or saved. Use sample details.
            </p>
            <button className="cta">Preview request</button>
          </div>
        </form>
      </div>
      <dialog
        className="sheet"
        aria-label="Request preview"
        ref={dialog}
        onClose={(e) => {
          if (e.currentTarget.returnValue !== "edit") {
            form.current?.reset();
            setHome(undefined);
          }
          e.currentTarget.returnValue = "";
          setPreview("");
        }}
      >
        <h2>Request preview</h2>
        <p className="my-6 wrap-anywhere">{preview}</p>
        <p>Demo only — no appointment has been booked.</p>
        <div className="mt-8 flex justify-between">
          <button
            className="underline"
            onClick={() => dialog.current?.close("edit")}
          >
            Edit
          </button>
          <button className="cta" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
      </dialog>
    </section>
  );
}
