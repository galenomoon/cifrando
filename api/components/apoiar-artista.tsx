import { FaYoutube, FaSpotify, FaInstagram } from 'react-icons/fa'

const SOCIAL_LINKS = [
  {
    icon: <FaYoutube size={28} />,
    href: 'https://www.youtube.com/@gvlenoofc',
    label: 'YouTube',
  },
  {
    icon: <FaSpotify size={28} />,
    href: 'https://open.spotify.com/artist/3mXZnWfNuGU6kjyU0NF62f?si=8UkX5X7WRNCQubsmybuL0g',
    label: 'Spotify',
  },
  {
    icon: <FaInstagram size={28} />,
    href: 'https://www.instagram.com/gvlenoofc/',
    label: 'Instagram',
  },
]

export function ApoiarArtista() {
  return (
    <div className="text-center space-y-5">
      <p className="text-xs leading-relaxed" style={{ color: 'rgba(225, 225, 225, 0.4)' }}>
        O app é <strong style={{ color: '#E1E1E1' }}>100% gratuito</strong>. Se ele te ajudou e
        você quiser retribuir o carinho (por favor, queira! rs), me segue nas redes e{' '}
        <strong style={{ color: '#E1E1E1' }}>APOIE UM ARTISTA 🫀</strong>:
      </p>
      <div className="flex justify-center gap-3">
        {SOCIAL_LINKS.map(({ icon, href, label }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="w-16 h-16 rounded-3xl flex items-center justify-center transition-all duration-150 active:scale-95 touch-manipulation"
            style={{ backgroundColor: '#2A2A2A', color: '#585757' }}
          >
            {icon}
          </a>
        ))}
      </div>
    </div>
  )
}
