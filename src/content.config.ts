import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const feature = z.object({
  label: z.string().min(1),
  category: z.enum(["structural", "exterior", "interior", "land", "buildings", "services", "surroundings"]).optional()
});

const properties = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/data/properties" }),
  schema: z.object({
    presentation: z.object({featureGrouping:z.enum(['flat','categories']).optional(),format:z.enum(['editorial','compact']).optional(),titles:z.object({gallery:z.string().optional(),features:z.string().optional(),distances:z.string().optional()}).strict().optional()}).strict().optional(),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: z.string().min(1),
    price: z.string().optional(),
    hero: z.object({
      eyebrow:z.string().optional(),
      subtitle: z.string().optional(),
      description: z.string().optional(),
      coverImage: z.string().min(1),
      video: z.object({
        enabled: z.boolean().default(false),
        source: z.string().url().optional()
      }).default({ enabled: false })
    }),
    summary: z.array(z.object({
      label: z.string().min(1),
      value: z.string().min(1),
      symbol:z.enum(["⌂","□","↗","○","▰","≈","♨","▣","◌","•"]).optional(),
      icon: z.enum(["surface", "home", "bed", "bath", "temperature", "pool", "land", "view", "garage", "stat-land", "stat-built", "stat-bed", "stat-bath", "stat-floors", "stat-garage", "stat-suite", "stat-pool", "stat-bbq", "stat-sea", "stat-green", "stat-front", "stat-orientation", "stat-beach", "stat-heating", "stat-ac", "stat-lift"]).optional(),
      show: z.boolean().default(true)
    })).default([]),
    property: z.object({
      sectionTitle: z.string().optional(),
      headline: z.string().optional(),
      paragraphs: z.array(z.string().min(1)).default([])
    }).default({ paragraphs: [] }),
    gallery: z.object({
      enabled: z.boolean().default(false),
      images: z.array(z.object({
        source: z.string().min(1),
        alt: z.string().optional(),
        visible: z.boolean().default(true)
      })).default([])
    }).default({ enabled: false, images: [] }),
    media: z.object({
      alt:z.object({cover:z.string().optional(),property:z.string().optional(),features:z.string().optional(),location:z.string().optional(),distances:z.string().optional(),price:z.string().optional(),final:z.string().optional()}).strict().optional(),
      cover: z.string().min(1).optional(),
      sections: z.object({
        property: z.string().min(1).optional(),
        features: z.string().min(1).optional(),
        location: z.string().min(1).optional(),
        distances: z.string().min(1).optional(),
        price: z.string().min(1).optional(),
        final: z.string().min(1).optional()
      }).default({})
    }).optional(),
    features: z.array(feature).default([]),
    location: z.object({
      enabled: z.boolean().default(false),
      context:z.object({sectionTitle:z.string().optional(),headline:z.string().optional(),items:z.array(z.object({label:z.string().min(1),text:z.string().min(1)}).strict()).max(100).optional()}).strict().optional(),
      visibleName: z.string().optional(),
      address: z.string().optional(),
      latitude: z.number().optional(),
      longitude: z.number().optional()
    }).default({ enabled: false }),
    distances: z.object({
      enabled: z.boolean().default(false),
      items: z.array(z.object({
        destination: z.string().min(1),
        distance: z.string().min(1)
      })).default([])
    }).default({ enabled: false, items: [] }),
    contact: z.object({
      title:z.string().optional(),description:z.string().optional(),
      useDefault: z.boolean().default(true),
      whatsapp: z.string().optional(),
      email: z.string().email().optional()
    }).default({ useDefault: true })
  })
});

export const collections = { properties };

