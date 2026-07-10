/**
 * SocialProof — Testimonios de clientes con fade-in al scroll
 * 3-4 cards con avatar emoji, nombre, rating y comentario
 */

interface Testimonial {
  id: number;
  avatar: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    avatar: "👩",
    name: "María González",
    rating: 5,
    comment: "Excelente calidad y precio. Mi perro adoró el alimento.",
    date: "Hace 2 semanas",
  },
  {
    id: 2,
    avatar: "👨",
    name: "Juan Martínez",
    rating: 5,
    comment: "Compra fácil por WhatsApp. Muy atento el equipo.",
    date: "Hace 1 mes",
  },
  {
    id: 3,
    avatar: "👩‍🦰",
    name: "Sofía López",
    rating: 4,
    comment: "Buenas marcas, entrega rápida. Volveré a comprar.",
    date: "Hace 3 semanas",
  },
  {
    id: 4,
    avatar: "👨‍🔬",
    name: "Carlos Rodríguez",
    rating: 5,
    comment: "Mi gato estaba delgado, con este alimento mejoró mucho.",
    date: "Hace 1 semana",
  },
];

export function SocialProof() {
  return (
    <section className="py-12 bg-cream-50 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="font-display text-3xl font-bold text-forest-900 mb-2">
            Lo que dicen nuestros clientes
          </h2>
          <p className="text-ink-500 text-lg">
            Confían en JMRaciones para alimentar a sus mascotas
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.id}
              className="card-sm bg-white rounded-lg p-4 hover:shadow-card-hover transition-shadow duration-base"
              style={{
                animation: `scroll-reveal 0.6s ease-out ${
                  index * 0.1
                }s both`,
              }}
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-3">
                <div className="text-3xl">{testimonial.avatar}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-forest-900 truncate">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-ink-500">{testimonial.date}</p>
                </div>
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={i < testimonial.rating ? "text-lg" : "text-lg opacity-30"}
                  >
                    ⭐
                  </span>
                ))}
              </div>

              {/* Comment */}
              <p className="text-sm text-ink-500 leading-relaxed line-clamp-3">
                "{testimonial.comment}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
