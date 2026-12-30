import Link from "./StoreLink";
import { ArrowRight, MapPin } from "lucide-react";
import SafeImage from "./SafeImage";
import { PET_EMOJI } from "../lib/constants";
import { formatAge } from "../lib/age.mjs";

export default function PetCard({ pet, onAdopt }) {
  return (
    <div data-motion="card" className="store-card flex flex-col">
      <Link href={"/adopt/" + pet.id} className="block flex-1">
        <SafeImage
          src={pet.imageUrl || pet.image_url}
          alt={pet.name}
          className="store-card-image"
          emoji={PET_EMOJI[pet.type] || "🐾"}
        />
        <div className="p-3 sm:p-4">
          <h3 className="font-semibold text-black">{pet.name}</h3>
          <p className="text-sm text-gray-500">
            {[pet.type, formatAge(pet.age)].filter(Boolean).join(", ")}
          </p>
          <p className="mt-1 flex items-center gap-1 text-sm text-gray-600"><MapPin size={13} className="shrink-0" aria-hidden="true" /> {pet.location}</p>
          <span className="mt-3 flex items-center gap-1 text-sm font-medium text-purple-700">
            View details <ArrowRight size={14} aria-hidden="true" />
          </span>
        </div>
      </Link>
      {onAdopt && (
        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={() => onAdopt(pet)}
            className="w-full rounded-lg bg-purple-700 px-3 py-2 text-sm font-semibold text-white hover:bg-purple-800"
          >
            Adopt / Express Interest
          </button>
        </div>
      )}
    </div>
  );
}
