require("dotenv").config({ path: ".env.local" })
require("dotenv").config()
const path = require("path")
const mongoose = require("mongoose")
const { v2: cloudinary } = require("cloudinary")

const imageAssets = [
  "C:/Users/bhanp/.cursor/projects/e-react-campus-hub/assets/c__Users_bhanp_AppData_Roaming_Cursor_User_workspaceStorage_38294e35fe5ac5962326d19706cfb43f_images_wallpaperflare.com_wallpaper__4_-38b59932-b95b-455b-bc9b-636884b83dda.png",
  "C:/Users/bhanp/.cursor/projects/e-react-campus-hub/assets/c__Users_bhanp_AppData_Roaming_Cursor_User_workspaceStorage_38294e35fe5ac5962326d19706cfb43f_images_wallpaperflare.com_wallpaper__3_-be50f337-8512-43cc-af88-c38c974b1519.png",
  "C:/Users/bhanp/.cursor/projects/e-react-campus-hub/assets/c__Users_bhanp_AppData_Roaming_Cursor_User_workspaceStorage_38294e35fe5ac5962326d19706cfb43f_images_wallpaperflare.com_wallpaper-717d5c60-ce03-4bde-81e8-9c98650f22df.png",
  "C:/Users/bhanp/.cursor/projects/e-react-campus-hub/assets/c__Users_bhanp_AppData_Roaming_Cursor_User_workspaceStorage_38294e35fe5ac5962326d19706cfb43f_images_wallpaperflare.com_wallpaper__2_-7761d757-c8bb-4bb4-804e-ddfb38a1152b.png",
  "C:/Users/bhanp/.cursor/projects/e-react-campus-hub/assets/c__Users_bhanp_AppData_Roaming_Cursor_User_workspaceStorage_38294e35fe5ac5962326d19706cfb43f_images_cosmic-light-trails-3840x1080-20467-ea14edc8-1a6c-4cce-9041-f526933d68ce.png",
  "C:/Users/bhanp/.cursor/projects/e-react-campus-hub/assets/c__Users_bhanp_AppData_Roaming_Cursor_User_workspaceStorage_38294e35fe5ac5962326d19706cfb43f_images_wallpaperflare.com_wallpaper__1_-4afde2d6-2010-4039-a09c-e348b54827ad.png",
]

async function uploadImages() {
  const uploaded = []
  for (let i = 0; i < imageAssets.length; i += 1) {
    const filePath = imageAssets[i]
    const result = await cloudinary.uploader.upload(filePath, {
      folder: "campus-hub/seeds",
      resource_type: "image",
      public_id: `seed-${Date.now()}-${i + 1}-${path.basename(filePath, path.extname(filePath))}`,
      overwrite: true,
    })
    uploaded.push(result.secure_url)
  }
  return uploaded
}

async function main() {
  const mongoUri = process.env.MONGODB_URI
  if (!mongoUri) throw new Error("MONGODB_URI is missing")

  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  })

  if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary environment variables are missing")
  }

  await mongoose.connect(mongoUri)
  const db = mongoose.connection.db
  const now = new Date()

  console.log("Uploading images to Cloudinary...")
  const urls = await uploadImages()
  console.log(`Uploaded ${urls.length} images.`)

  await Promise.all([
    db.collection("events").deleteMany({}),
    db.collection("clubs").deleteMany({}),
    db.collection("rsvps").deleteMany({}),
    db.collection("clubmembers").deleteMany({}),
    db.collection("comments").deleteMany({}),
    db.collection("threads").deleteMany({}),
  ])

  const existingUser = await db.collection("users").findOne({ email: "seed-admin@campushub.local" })
  const userId = existingUser?._id || new mongoose.Types.ObjectId()

  if (!existingUser) {
    await db.collection("users").insertOne({
      _id: userId,
      email: "seed-admin@campushub.local",
      passwordHash: "seeded-password-hash",
      name: "Campus Seed Admin",
      role: "CLUB_ADMIN",
      createdAt: now,
      updatedAt: now,
    })
  }

  const clubs = [
    {
      _id: new mongoose.Types.ObjectId(),
      name: "Cosmic Photography Club",
      description: "A community exploring astrophotography, space visuals, and night-sky storytelling.",
      category: "Photography",
      logo: urls[0],
      coverImage: urls[1],
      membersCount: 42,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: new mongoose.Types.ObjectId(),
      name: "Anime & Manga Society",
      description: "Weekly screenings, manga circles, and creative fan-art sessions for anime lovers.",
      category: "Entertainment",
      logo: urls[2],
      coverImage: urls[3],
      membersCount: 58,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: new mongoose.Types.ObjectId(),
      name: "Space Tech Forum",
      description: "Talks and workshops on astronomy, simulation, UI, and futuristic engineering ideas.",
      category: "Technology",
      logo: urls[4],
      coverImage: urls[5],
      membersCount: 36,
      createdAt: now,
      updatedAt: now,
    },
  ]

  await db.collection("clubs").insertMany(clubs)

  await db.collection("clubmembers").insertMany(
    clubs.map((club) => ({
      userId,
      clubId: club._id,
      role: "CLUB_ADMIN",
      joinedAt: now,
    }))
  )

  const dayMs = 24 * 60 * 60 * 1000
  const events = [
    {
      title: "Galaxies Through the Lens",
      description: "Hands-on session on shooting galaxy-style compositions and post-processing color depth.",
      venue: "Media Lab 2",
      image: urls[0],
      clubId: clubs[0]._id,
      tags: ["photography", "space", "editing"],
      dateOffsetDays: 2,
    },
    {
      title: "Planetary Color Grading Workshop",
      description: "Learn cinematic grading techniques inspired by planetary palettes and cosmic gradients.",
      venue: "Design Studio A",
      image: urls[1],
      clubId: clubs[0]._id,
      tags: ["workshop", "design", "creative"],
      dateOffsetDays: 6,
    },
    {
      title: "Anime Aesthetics Night",
      description: "A themed evening of iconic anime visuals, scene breakdowns, and style discussion.",
      venue: "Auditorium B",
      image: urls[2],
      clubId: clubs[1]._id,
      tags: ["anime", "screening", "community"],
      dateOffsetDays: 4,
    },
    {
      title: "Mecha Art Jam",
      description: "Live digital art jam focused on mecha concept art and bold visual storytelling.",
      venue: "Creative Hub 1",
      image: urls[3],
      clubId: clubs[1]._id,
      tags: ["art", "anime", "design"],
      dateOffsetDays: 9,
    },
    {
      title: "Space-Time Visual Simulation",
      description: "Interactive demo on rendering high-speed light trails and cosmic motion effects.",
      venue: "Innovation Center",
      image: urls[4],
      clubId: clubs[2]._id,
      tags: ["simulation", "tech", "visualization"],
      dateOffsetDays: 3,
    },
    {
      title: "Beyond the Horizon: Deep Space Talk",
      description: "An open session on deep-space concepts, visuals, and speculative technology futures.",
      venue: "Lecture Hall 4",
      image: urls[5],
      clubId: clubs[2]._id,
      tags: ["space", "talk", "future-tech"],
      dateOffsetDays: 11,
    },
  ].map((event) => ({
    _id: new mongoose.Types.ObjectId(),
    title: event.title,
    description: event.description,
    date: new Date(now.getTime() + event.dateOffsetDays * dayMs),
    venue: event.venue,
    image: event.image,
    clubId: event.clubId,
    createdBy: userId,
    tags: event.tags,
    rsvpCount: 0,
    createdAt: now,
    updatedAt: now,
  }))

  await db.collection("events").insertMany(events)

  console.log("Seed complete:")
  console.log(`- Clubs: ${clubs.length}`)
  console.log(`- Events: ${events.length}`)
  console.log("- Cloudinary URLs used:")
  urls.forEach((url, idx) => console.log(`  ${idx + 1}. ${url}`))

  await mongoose.disconnect()
}

main().catch(async (error) => {
  console.error("Seed failed:", error.message)
  try {
    await mongoose.disconnect()
  } catch {}
  process.exit(1)
})
