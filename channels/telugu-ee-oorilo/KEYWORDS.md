# The look keywords: what each one means, and when to use it
Sources: the 12 terms Vivek gave on 2026-12-23 and ten Instagram reels (2026-12-25). 35 switches in our engine: 12 in `shorts/tittu/pro.ts`, 23 in `shorts/kiraak/keys.ts` (library/cartoon-shorts-kit). Before/after pictures of all 35: `shorts/2027-01-14-TE05-old-umbrella/storyboard/`.

**How to use them.** **All 35 are on by default in every film** (Vivek, 2026-12-26, after watching TE05). What changes is how each one looks in this story's world: the wave keyword is a river in one film, a pond or a filled bucket in another. Part F says which ones lead in which place. A keyword that has nothing to act on (no water anywhere) simply stays quiet; never add an object to the story only to show a keyword. People stay white, flat-faced stickmen: no keyword is ever drawn over a face.

**Test one:** `OFF=foam LOOK=2 node shorts/kiraak/stills.mjs OUT 0.5 718 TE05` draws the "before" picture.

## A. The 12 basics
| Keyword (OFF name) | What it does | Why it matters | Watch out |
|---|---|---|---|
| Procedural noise (`noise`) | irregular spots and grain made by a formula | real earth, plaster and cloth are never one flat colour | too strong looks dirty |
| Normal mapping (`normal`) | fakes small bumps by bending the light, the shape stays flat | grooves in wood and stone for almost no cost | invisible in flat light |
| Roughness map (`rough`) | says where a surface is shiny and where it is dull | wet against dry, metal against rust | everything shiny = plastic |
| Ambient occlusion (`ao`) | darkens corners and gaps where little light gets in | things sit together instead of being pasted on | too strong = soot |
| Soft directional shadows (`shadow`) | shadow with a soft edge from one light direction | puts people and things on the ground | must fall the same way everywhere |
| Subsurface scattering (`sss`), also "translucency" and "leaf translucency" | light shines through thin things | sarees, leaves, umbrellas and lanterns glow against the light | needs light from behind |
| Planar reflection (`mirror`) | draws the scene a second time, upside down, in flat water | puddles and rivers show the people | only where water makes sense |
| Water caustics (`caustics`) | the dancing light lines water throws on things | makes water feel alive on steps and walls | only near water |
| Fresnel rim light (`rim`) | edges seen at a flat angle catch more light | lifts shapes off a dark background | our ink line does half of this already |
| Volumetric fog (`fog`), also "volumetric light", "god rays" and "height fog" | air you can see, with light beams in it | depth: far things go pale | starts behind the actors |
| Emissive bloom (`bloom`) | bright things bleed light around them | lamps and fire look hot | white faces must never bloom |
| ACES tone mapping (`tone`) | squeezes very bright and very dark like film does | no burnt-out whites | about half strength |

## B. Shape and surface
| Keyword (OFF name) | What it does | Use it for | Leave it out |
|---|---|---|---|
| Displacement (`displace`), also "noise displacement" | really moves the ground up and down (normal mapping only pretends) | fields, bunds, hills, river banks | where people stand: feet must not sink |
| Signed distance fields (`sdf`) | builds a shape from "how far is the surface", so lumps melt together and can be cut | granite boulders, cliffs, temple rock | straight things such as houses |
| Space colonization (`trees`), also "fractal trees" | branches grow towards free space like a real tree | banyan, neem, tamarind | palms (one trunk) |
| Alpha masking (`mask`) | cuts the leaf shape out of a flat card | leaves, ferns, torn paper, lace | big close-ups of one leaf |
| Instanced foliage (`foliage`), also "GPU instancing" | one plant drawn thousands of times, each a bit different | rice, grass, flowers, crowds of things | fewer than about 50 copies |
| Parallax occlusion (`parallax`) | a flat wall whose joints look carved in as the camera moves | brick and laterite walls, paved streets | round things, picture edges |
| Cloth simulation (`cloth`) | points joined by springs, moved by wind and weight | sarees on a line, flags, sails, a wedding canopy | clothes on our actors |
| Voronoi fracture (`fracture`) | breaks a thing into natural, uneven pieces | a pot, a coconut, a glass, a wall | soft things |
| Clear coat (`clearcoat`), also "flake shader" and "dynamic reflections" | glossy lacquer over metal flakes, the world mirrored in it | autos, buses, bikes, new steel pots | old, dusty things |

## C. Water
| Keyword (OFF name) | What it does | Use it for | Leave it out |
|---|---|---|---|
| Gerstner waves (`waves`) | water moves in circles: sharp crests, wide valleys | river in flood, sea | a well, a bucket |
| Buoyancy (`buoyancy`) | the boat rises, tilts and rolls with the waves below it | every boat, a floating lamp | nothing afloat may be without it |
| Jacobian foam (`foam`) | finds where a wave folds over and turns it white there | storms, rapids, banks | calm ponds |
| Depth absorption (`depth`), also "refractive water" | deeper water swallows more light, shallow water is clear | steps under water, river banks | muddy puddles |
| Flow map (`flow`) | gives each spot a direction, the water runs round rocks | rivers, canals, waterfalls | still water |
| Ripple simulation (`ripples`) | rings that spread from every drop or step | rain on water, a stone thrown in | dry scenes |

## D. Air, fire and movement
| Keyword (OFF name) | What it does | Use it for | Leave it out |
|---|---|---|---|
| Ray-marched clouds (`clouds`), also "volumetric clouds" | walks through the cloud step by step, so it has a bright and a dark side | every big sky: dawn, storm | rooms |
| Volumetric smoke (`smoke`) | the same walk through smoke and flames | Bhogi fire, a stove, incense, a train | small far smoke |
| Heat haze (`heat`) | bends the picture above something hot | fire, a summer road, a tawa | rain and night cold |
| Global illumination (`gi`) | light bounces: red earth and fire colour what is near | sunrise, fire, a red room | flat noon light |
| Per-object motion blur (`mblur`) | only the fast thing is smeared, not the whole picture | something thrown, a passing bus | talking faces |
| Particle systems (`particles`), also "soft particles" and "GPU particles" | thousands of small points with their own path | rain, sparks, petals, dust | more than one kind at a time |
| Fractal lightning (`lightning`) | a line broken in the middle again and again | one or two strikes on a turning point | as decoration |
| Colour grading (`grade`) | one colour mood over the whole picture | cold past against warm present | never on faces |

## E. In the reels, but our kit already had them (no switch)
| Keyword | Where it is |
|---|---|
| Procedural modeling, shape grammar, procedural architecture | our houses, tower, temple and bus are built by rules in code (`tittu/parts.ts`) |
| PBR materials, procedural textures | every material has colour, roughness and bumps (noise + normal + rough) |
| Image-based lighting, sky lighting, emissive lighting | the sky lights the scene (`tittu/lights.ts`), lamps glow by themselves |
| Shadow mapping, cascaded shadow maps | the shadow box is fitted to each picture, which does the same job |
| Inverse kinematics | give the hand a point, elbow and shoulder follow: how every actor holds things |
| World dressing | crowd, signs, garlands, washing lines, muggu |
| Cinematic finish | bloom + tone + grade together |
| Photo-scanned models | **not used**: photographed objects would clash with our drawn look |

## F. Which keywords lead in which place (all 35 stay on)
| Place or mood | These lead | The feeling |
|---|---|---|
| Village morning, feast, fire | displace, foliage, trees + mask, clouds, smoke, heat, gi, particles (sparks), grade (warm) | warm, alive |
| River or sea in a storm | waves, buoyancy, foam, flow, ripples, clouds, particles (rain), lightning, grade (cold) | danger |
| Temple steps, tank, ghat | depth, ripples, sdf, trees + mask | quiet, holy |
| Rice field, farm | displace, foliage, clouds, flow (canal), particles (dust) | wide, hopeful |
| Street, bus stand, city | parallax, clearcoat, mblur, cloth (awnings), particles (dust) | busy, funny |
| Wedding, fair | cloth, particles (petals), clearcoat, gi | rich, colourful |
| Room at night | gi, particles (dust in a beam), grade | close, sad |
| A comic outburst | fracture, mblur | one hard hit |

**Rule of thumb:** all 35 on, three to five of them lead in each place, one is the star of the scene. Vivek's favourites in TE05: the Godavari (waves, foam, buoyancy), the thunder (lightning) and the Bhogi fire with its hot air (smoke, heat, particles).
**Render time:** clouds, smoke and water cost the most. TE05 will probably take a little longer per second than the version 3 films; the first render tells us.
