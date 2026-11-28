import type  { Movie} from "../types/Movie";
import { Link } from "react-router-dom";

const openAddirecto = () => {
  window.open("https://omg10.com/4/10893314", "_blank");
};

export default function HeroBanner({ movie }: { movie: Movie }) {
  return (
    <div className="relative w-full h-[85vh] mb-8">
      {/* imagen de fondo */}
      <img
        src={"https://spoiler.mx/wp-content/uploads/2026/10/The-Hunger-Games-Sunrise-on-the-Reaping-1536x864.webp"}
        className="w-full h-full object-cover"
      />

      {/* overlay oscuro */}
      <div className="absolute inset-0 bg-black bg-opacity-60" />

     
      <div className="absolute bottom-10 left-10 max-w-xl">
     <h1 className="text-4xl text-white font-bold mb-4">{ "ESTRENO: LOS JUEGOS DEL HAMBRE AMANECER EN LA COSECHA"}</h1>
       

        <p className="text-gray-300 mb-4 line-clamp-3">
          {"Explora Panem 24 años antes de la saga de Katniss, comenzando en la mañana de la cosecha de los 50º Juegos del Hambre, donde participa un joven Haymitch Abernathy."}
        </p>

        <Link to={`/movie/${(movie.id).replace("1","90")}`}>
          <button onClick={openAddirecto}
          className="bg-red-600 px-6 py-2 rounded hover:bg-red-700 transition">
            
            ▶ Ver ahora
          </button>
        </Link>
      </div>
    </div>
  );
}