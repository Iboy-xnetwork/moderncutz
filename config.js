/* ============================================================
   MODERN CUTZ - SETTINGS. Edit this file only.
   Details marked CHECK come from your old pages. Prices, barbers and
   hours marked CHANGE ME are placeholders I made up.
   ============================================================ */
const CONFIG = {
  shop: {
    name: "Modern Cutz Barber",
    owner: "Merlin Swarts",
    est: "2017",
    phone: "079 717 8456",            // CHECK: from your old Contact page. The agreement used 064 658 1311
    whatsapp: "27797178456",          // same number, international format, no + or spaces
    notifyEmail: "merlinhere@gmail.com", // CHECK: from your old Contact page. Bookings are emailed here
    address: "Jasman Street, Reiger Park, Boksburg, South Africa",
    mapQuery: "Jasman Street, Reiger Park, Boksburg, South Africa",
    facebook: "https://www.facebook.com/profile.php?id=100063670714146",
    instagram: "",                    // paste the link when you have it
    tiktok: ""                        // paste the link when you have it
  },

  // CHANGE ME: real services, prices (Rand) and durations (minutes)
  services: [
    { id: "cut",   name: "Haircut",             price: 60,  duration: 30 },
    { id: "fade",  name: "Fade / Taper",        price: 80,  duration: 45 },
    { id: "line",  name: "Fade with Line",      price: 90,  duration: 45 },
    { id: "dye",   name: "Haircut with Dye",    price: 150, duration: 60 },
    { id: "kids",  name: "Kids Cut (under 12)", price: 50,  duration: 30 },
    { id: "beard", name: "Beard Trim & Shave",  price: 40,  duration: 20 }
  ],

  // CHANGE ME: barber names. With one barber the "choose a barber" step hides itself.
  barbers: [
    { id: "b1", name: "Merlin" }
  ],

  // CHANGE ME: opening hours. 0 = Sunday ... 6 = Saturday. null = closed.
  hours: { 0: null, 1: ["09:00","18:00"], 2: ["09:00","18:00"], 3: ["09:00","18:00"],
           4: ["09:00","18:00"], 5: ["09:00","19:00"], 6: ["08:00","16:00"] },

  slotMinutes: 30,        // booking times every 30 min
  daysAhead: 14,          // how far ahead clients can book
  closedDates: [],        // e.g. ["2026-12-25"]

  barberPin: "1234",      // CHANGE ME: the PIN for barber.html

  logo: "FB_IMG_1690790259350.jpg",
  gallery: ["FB_IMG_1690790243391.jpg", "FB_IMG_1690790259350.jpg"], // add more photo file names
  video: "FbVideo_1690871252168.mp4",

  // Products page. Photo file names are the ones from your old Products page.
  products: [
    { name: "Haircut products",  img: "haircut products.jfif" },
    { name: "Beard shampoo",     img: "berad shampol pictures.jfif" },
    { name: "Hair gum",          img: "hairgum.jfif" },
    { name: "Jeff Barber",       img: "jeff barber.jfif" },
    { name: "Hawkins",           img: "hawkins.jfif" }
  ],
  // Styles shown on the Products page. svc = which service it books.
  styles: [
    { name: "Ivy League",       img: "1-the-ivy-league-mens-cut.webp", svc: "cut" },
    { name: "Barbershop cut",   img: "Barbershop-Haircuts.jpg",        svc: "cut" },
    { name: "Low fade",         img: "low fade 1.jfif",                svc: "fade" },
    { name: "Taper",            img: "images tapper.jfif",             svc: "fade" },
    { name: "Mid fade",         img: "mid-fade_jpg-600x390.jfif",      svc: "fade" }
  ],

  reviews: [],            // real reviews only: [{ name: "Name", text: "..." }]

  /* OPTIONAL, free, no server: automatic emails with EmailJS. Leave empty and the
     "Email it" button opens the client's own email app instead. */
  emailjs: { publicKey: "", serviceId: "", templateId: "" },

  /* OPTIONAL later: Firebase to share bookings between devices. Leave null for now. */
  firebase: null
};
