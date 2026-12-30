import Link from "next/link";
import SafeImage from "./SafeImage";
import { PET_EMOJI } from "../lib/constants";
import { formatAge } from "../lib/age.mjs";

export default function PetCard({ pet, onAdopt }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden hover:shadow-lg transition">
      <Link href={"/adopt/" + pet.id} className="block">
      <SafeImage
        src={pet.imageUrl || pet.image_url}
        alt={pet.name}
        className="h-40 w-full"
        emoji={PET_EMOJI[pet.type] || "🐾"}
      />
      <div className="p-3">
        <h3 className="font-semibold text-black">{pet.name}</h3>
        <p className="text-sm text-gray-500">
          {[pet.type, formatAge(pet.age)].filter(Boolean).join(", ")}
        </p>
        <p className="text-sm text-gray-500">📍 {pet.location}</p>
        <span className="inline-block mt-3 text-sm font-medium text-purple-700">
          View Details →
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
