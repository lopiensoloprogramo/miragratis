import type { Movie } from "../types/Movie";

import { Link } from "react-router-dom";

const openAddirecto = () => {
  window.open("https://omg10.com/4/10893314", "_blank");
};

export default function HeroBanner({ movie }: { movie: Movie }) {
  return (
    <div className="relative w-full h-[85vh] mb-8">
      {/* imagen de fondo */}
      <img
        src={"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfkLWSCKMtWovS1mL3x6cRPXR8vFNz-CZCmp3Z4d3vyh7usno24-QJfkg&s=10"}
        className="w-full h-full object-cover"
      />

      {/* overlay oscuro */}
      <div className="absolute inset-0 bg-black bg-opacity-60" />

     
      <div className="absolute bottom-10 left-10 max-w-xl">
     <h1 className="text-4xl text-white font-bold mb-4">{ "ESTRENO: Avengers: Doomsday"}</h1>
       

        <p className="text-gray-300 mb-4 line-clamp-3">
          {"Los héroes más queridos de tres universos distintos son abocados a una colisión catastrófica donde tendrán que hacer frente a la mayor amenaza a su existencia hasta la fecha."}
        </p>

        <Link to={`/movie/${(movie.id).replace("1","99")}`}>
          <button onClick={openAddirecto}
          className="bg-red-600 px-6 py-2 rounded hover:bg-red-700 transition">
            
            ▶ Ver ahora
          </button>
        </Link>
      </div>
    </div>
  );
}