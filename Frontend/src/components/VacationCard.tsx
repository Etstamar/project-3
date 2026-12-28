import { Link } from 'react-router-dom'
import { imageUrl } from '../api'
import type { Vacation } from '../types'
import { formatDate, formatPrice } from '../utils'

interface VacationCardProps {
  vacation: Vacation
  mode: 'user' | 'admin'
  onLike?: (vacation: Vacation) => void
  onDelete?: (vacation: Vacation) => void
}

export default function VacationCard({ vacation, mode, onLike, onDelete }: VacationCardProps) {
  return (
    <article className="vacation-card">
      <img src={imageUrl(vacation.imageFileName)} alt={vacation.destination} />
      <div className="vacation-card-body">
        <h2>{vacation.destination}</h2>
        <p>{vacation.description}</p>
        <p className="vacation-meta">
          {formatDate(vacation.startDate)} – {formatDate(vacation.endDate)}
        </p>
        <p className="vacation-price">{formatPrice(vacation.price)}</p>
        <p className="vacation-likes">
          {vacation.likesCount} {vacation.likesCount === 1 ? 'like' : 'likes'}
        </p>
        {mode === 'user' && onLike && (
          <button type="button" className={vacation.isLiked ? 'liked' : ''} onClick={() => onLike(vacation)}>
            {vacation.isLiked ? 'Unlike' : 'Like'}
          </button>
        )}
        {mode === 'admin' && (
          <div className="card-actions">
            <Link to={`/admin/edit/${vacation.vacationId}`} className="button-link">
              Edit
            </Link>
            <button type="button" className="danger" onClick={() => onDelete?.(vacation)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
