import type { ImageMetadata } from 'astro';
import cliffOverlook from '../assets/photos/cliff-overlook.jpg';
import delicateArch from '../assets/photos/delicate-arch.jpg';
import funnyFace from '../assets/photos/funny-face.jpg';
import halfDome from '../assets/photos/half-dome.jpg';
import hammock2 from '../assets/photos/hammock-2.jpg';
import hammockCamp from '../assets/photos/hammock-camp.jpg';
import truck from '../assets/photos/truck.jpg';
import truck2 from '../assets/photos/truck-2.jpg';
import mountainLake from '../assets/photos/mountain-lake.jpg';
import portraitOutdoors from '../assets/photos/portrait-outdoors.jpg';
import sandDunes from '../assets/photos/sand-dunes.jpg';
import sleepingBag from '../assets/photos/sleeping-bag.jpg';
import snake from '../assets/photos/snake.jpg';
import suitBw from '../assets/photos/suit-bw.jpg';
import summit from '../assets/photos/summit.jpg';
import yosemiteValley from '../assets/photos/yosemite-valley.jpg';

export interface Photo {
  src: ImageMetadata;
  alt: string;
  caption: string;
}

// To add a photo: strip its metadata (GPS!) and resize it first, e.g.
//   node scripts/add-photo.mjs ~/Downloads/photo.jpg my-photo
// then import it here.
export const PHOTOS = {
  portraitOutdoors: { src: portraitOutdoors, alt: 'Dev Sanghani smiling in a hiking jacket and backpack in front of red sandstone', caption: 'Out on the trail' },
  suitBw: { src: suitBw, alt: 'Black and white portrait of Dev Sanghani in a suit', caption: 'Conference mode' },
  truck: { src: truck, alt: 'Dev taking a selfie beside the white CyberTruck Challenge box truck on a dirt road', caption: 'CyberTruck Challenge, Colorado State' },
  truck2: { src: truck2, alt: 'Dev pointing at the CyberTruck Challenge and CSU Systems Engineering logos on a box truck', caption: 'Hacking heavy vehicles at CyberTruck Challenge' },
  halfDome: { src: halfDome, alt: 'Dev with a red backpack looking at Half Dome in Yosemite', caption: 'Half Dome, Yosemite' },
  yosemiteValley: { src: yosemiteValley, alt: 'Dev in sunglasses at Tunnel View, Yosemite Valley', caption: 'Tunnel View, Yosemite' },
  delicateArch: { src: delicateArch, alt: 'Dev hiking in front of Delicate Arch', caption: 'Delicate Arch, Utah' },
  cliffOverlook: { src: cliffOverlook, alt: 'Dev sitting on a rock ledge above a wide valley', caption: 'Above it all, Colorado' },
  summit: { src: summit, alt: 'Dev with arms spread wide on a rocky summit', caption: 'Made it to the top' },
  mountainLake: { src: mountainLake, alt: 'Dev pointing at an alpine lake below snowy peaks', caption: 'Alpine lake, Rocky Mountains' },
  sandDunes: { src: sandDunes, alt: 'Dev standing on a sand dune under a cloudy sky', caption: 'Great Sand Dunes' },
  hammockCamp: { src: hammockCamp, alt: 'Dev lying in an orange hammock in the forest', caption: 'Hammock camp' },
  hammock2: { src: hammock2, alt: 'Dev in a blue hammock between pine trees, a dog watching nearby', caption: 'Zero bars of signal' },
  sleepingBag: { src: sleepingBag, alt: 'Dev in an orange sleeping bag holding up a small critter found at camp', caption: 'Made a new friend at camp' },
  funnyFace: { src: funnyFace, alt: 'Dev making a wide-eyed surprised face at the camera', caption: 'When the exploit works first try' },
  snake: { src: snake, alt: 'Dev laughing while wearing a corn snake like a scarf', caption: 'Pair programming partner' },
} satisfies Record<string, Photo>;

export const GALLERY: Photo[] = [
  PHOTOS.halfDome,
  PHOTOS.funnyFace,
  PHOTOS.hammockCamp,
  PHOTOS.delicateArch,
  PHOTOS.cliffOverlook,
  PHOTOS.snake,
  PHOTOS.mountainLake,
  PHOTOS.sleepingBag,
  PHOTOS.summit,
  PHOTOS.sandDunes,
  PHOTOS.yosemiteValley,
  PHOTOS.hammock2,
  PHOTOS.truck,
];
