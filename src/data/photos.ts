import type { ImageMetadata } from 'astro';
import truck from '../assets/photos/truck.jpg';
import delicateArch from '../assets/photos/delicate-arch.jpg';
import redCarpet from '../assets/photos/red-carpet.jpg';
import soldering from '../assets/photos/soldering.jpg';
import engineLab from '../assets/photos/engine-lab.jpg';
import brakeJob from '../assets/photos/brake-job.jpg';
import halfDomePoint from '../assets/photos/half-dome-point.jpg';
import tunnelTree2 from '../assets/photos/tunnel-tree-2.jpg';
import underTheArch from '../assets/photos/under-the-arch.jpg';
import hammockSelfie from '../assets/photos/hammock-selfie.jpg';
import campCooking from '../assets/photos/camp-cooking.jpg';
import goldenRetriever from '../assets/photos/golden-retriever.jpg';
import catShoulder from '../assets/photos/cat-shoulder.jpg';

export interface Photo {
  src: ImageMetadata;
  alt: string;
  caption: string;
}

// To add a photo: strip its metadata (GPS!) and resize it first, e.g.
//   node scripts/add-photo.mjs ~/Downloads/photo.jpg my-photo
// then import it here.
export const PHOTOS = {
  truck: { src: truck, alt: "Dev taking a selfie beside a white research box truck from Dev's Colorado State University lab, parked on a dirt road", caption: "Our lab's research truck, Colorado State University" },
  delicateArch: { src: delicateArch, alt: "Dev hiking in front of Delicate Arch", caption: "Delicate Arch, Utah" },
  redCarpet: { src: redCarpet, alt: "Dev in a grey blazer and patterned shirt standing on a red carpet in front of a blue step-and-repeat backdrop", caption: "Dressed up for once" },
  soldering: { src: soldering, alt: "Dev soldering a small board under a lamp at a lab bench, with flexible blue clamp arms", caption: "Bench time in the lab" },
  engineLab: { src: engineLab, alt: "Dev pointing at a large yellow diesel engine on a test stand in an engine lab", caption: "Big engines, bigger attack surface" },
  brakeJob: { src: brakeJob, alt: "Dev crouched beside a red car with the wheel off, working on the brakes with tools on the ground", caption: "Saturday brake job" },
  halfDomePoint: { src: halfDomePoint, alt: "Dev in sunglasses gesturing at Half Dome from a viewpoint in Yosemite", caption: "Ta-da: Half Dome" },
  tunnelTree2: { src: tunnelTree2, alt: "Dev framed by the tunnel cut through a towering sequoia, tall pines all around", caption: "Tiny human, very big tree" },
  underTheArch: { src: underTheArch, alt: "Dev smiling under a sandstone arch at Arches National Park, with the sun and desert canyon behind", caption: "Shade, finally. Arches National Park, where someone saw this and decided to build Arch Linux" },
  hammockSelfie: { src: hammockSelfie, alt: "Dev lying in an orange hammock in a pine forest", caption: "Hammock mode" },
  campCooking: { src: campCooking, alt: "Dev in a green apron chopping vegetables at a campsite table", caption: "Camp chef" },
  goldenRetriever: { src: goldenRetriever, alt: "Dev smiling next to a golden retriever wearing a red bandana", caption: "Made a friend" },
  catShoulder: { src: catShoulder, alt: "Dev smiling while a black cat perches on Dev's shoulder", caption: "Shoulder cat" },
} satisfies Record<string, Photo>;

export const GALLERY: Photo[] = [
  PHOTOS.halfDomePoint,
  PHOTOS.soldering,
  PHOTOS.underTheArch,
  PHOTOS.goldenRetriever,
  PHOTOS.engineLab,
  PHOTOS.hammockSelfie,
  PHOTOS.catShoulder,
  PHOTOS.delicateArch,
  PHOTOS.campCooking,
  PHOTOS.tunnelTree2,
  PHOTOS.brakeJob,
  PHOTOS.truck,
];
