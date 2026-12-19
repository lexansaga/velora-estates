"use client";
import { useRef } from "react";
import Image from "next/image";
import { Expand, X } from "lucide-react";
import { Home, rooms as standardRooms, photo, number } from "../../residences";
import { Arrows, useSlider } from "../../slider";
export default function Gallery({ home }: { home: Home }) {
  const rooms=home.id==='lume'?[...standardRooms,'Aerial','Terrace','Twilight']:standardRooms;
  const { index, select, step, gestures } = useSlider(rooms.length);
  const viewer = useRef<HTMLDialogElement>(null);
  const caption = `${number(index + 1)} / ${number(rooms.length)}　${rooms[index]}`;
  const alt = `${home.name} — ${rooms[index]}`;
  return (
    <section className="gallery" aria-label="Residence gallery" {...gestures}>
      <div className="relative aspect-[77/61]">
        <button
          className="absolute inset-0 w-full"
          aria-label="Open image"
          onClick={() => viewer.current?.showModal()}
        >
          <Image
            key={index}
            src={photo(home, index)}
            alt={alt}
            fill
            sizes="(min-width:900px) 55vw, 100vw"
            loading="eager"
          />
          <span className="icon absolute top-4 right-4">
            <Expand size={19} />
          </span>
        </button>
        <Arrows step={step} item="image" />
      </div>
      <div className="thumbs flex flex-wrap items-center gap-4 mt-6">
        {rooms.map((room, i) => (
          <button
            key={room}
            onClick={() => select(i)}
            aria-label={room}
            aria-pressed={i === index}
            className="relative aspect-[81/50]"
          >
            <Image src={photo(home, i)} alt="" fill sizes="162px" />
          </button>
        ))}
        <p className="muted ml-auto" aria-live="polite">
          {caption}
        </p>
      </div>
      <dialog
        className="viewer"
        ref={viewer}
        aria-label={`${home.name} full screen gallery`}
      >
        <div className="relative h-full">
          <Image alt={alt} src={photo(home, index)} fill sizes="100vw" />
        </div>
        <button
          aria-label="Close"
          className="icon absolute top-4 right-4"
          onClick={() => viewer.current?.close()}
        >
          <X />
        </button>
        <p aria-live="polite" className="absolute left-4 bottom-6">
          {caption}
        </p>
        <Arrows step={step} item="image" />
      </dialog>
    </section>
  );
}
