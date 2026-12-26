// Every film of the channel made with this engine. A new film is added here once (new_film.py does it); the renderer and all checks read this list.
import te02 from "./te02/film";
import te03 from "./te03/film";
import te04 from "./te04/film";
import te05 from "./te05/film";
import te06 from "./te06/film";
import te07 from "./te07/film";
import te08 from "./te08/film";
import te10 from "./te10/film";
import te13 from "./te13/film";
export const FILMS = { te02, te03, te04, te05, te06, te07, te08, te10, te13 };
export type FilmId = keyof typeof FILMS;
