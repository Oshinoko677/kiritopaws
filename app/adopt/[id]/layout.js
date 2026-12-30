import { imageSrc } from "../../lib/images.mjs";
import { petsApi } from "../../lib/pets";
import { pageMetadata } from "../../lib/site";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const pet = await petsApi.getById(id).catch(() => null);
  if (!pet) return {};
  const about = [pet.type, pet.breed, pet.location].filter(Boolean).join(", ");
  return pageMetadata("Adopt " + pet.name, pet.story || about, imageSrc(pet.imageUrl));
}

export default function PetLayout({ children }) {
  return children;
}
