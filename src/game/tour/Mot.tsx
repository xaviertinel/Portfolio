import { useCallback, useEffect, useRef, useState } from 'react'
import type { GameProps } from './types'
import { CFG } from './config'
import { useT } from '../../lib/i18n'

// Le mot : quatre lettres, six essais. Vert = bonne place, jaune = lettre présente ailleurs.
// Raté : le mot s'affiche, et « Nouvel essai » relance avec un autre mot.

const { tries: TRIES, words: WORDS } = CFG.mot
const LEN = 4
const ROWS = ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN']
type Mark = 'ok' | 'in' | 'no'

const pickWord = (not?: string) => {
  const pool = WORDS.filter((w) => w !== not)
  return pool[Math.floor(Math.random() * pool.length)]
}

/** Notation en deux passes, pour les lettres doubles. */
function grade(guess: string, word: string): Mark[] {
  const marks: Mark[] = Array(LEN).fill('no')
  const left: Record<string, number> = {}
  for (let i = 0; i < LEN; i++) {
    if (guess[i] === word[i]) marks[i] = 'ok'
    else left[word[i]] = (left[word[i]] ?? 0) + 1
  }
  for (let i = 0; i < LEN; i++) {
    if (marks[i] === 'ok') continue
    if (left[guess[i]]) { marks[i] = 'in'; left[guess[i]]-- }
  }
  return marks
}

const plain = (k: string) => k.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()

export default function Mot({ say, end, skip }: GameProps) {
  const { t } = useT()
  const [word, setWord] = useState(() => pickWord())
  const [rows, setRows] = useState<string[]>([])
  const [cur, setCur] = useState('')
  const [lost, setLost] = useState(false)
  const [bump, setBump] = useState(0)
  const over = useRef(false)

  const keyMarks: Record<string, Mark> = {}
  rows.forEach((g) => grade(g, word).forEach((m, i) => {
    const k = g[i], was = keyMarks[k]
    if (was === 'ok' || (was === 'in' && m === 'no')) return
    keyMarks[k] = m
  }))

  const press = useCallback((k: string) => {
    if (over.current || lost) return
    if (k === 'ENTER') {
      if (cur.length < LEN) { setBump((b) => b + 1); say('Il faut quatre lettres.', 'curious'); return }
      const next = [...rows, cur]
      setRows(next); setCur('')
      if (cur === word) {
        over.current = true
        say(next.length === 1 ? 'Du premier coup ?! Chapeau.' : t('{mot}, trouvé en {n} essais !').replace('{mot}', word).replace('{n}', String(next.length)), 'excited', 'spin')
        window.setTimeout(() => end(true), 1300)
      } else if (next.length >= TRIES) {
        setLost(true)
        say(t('C’était {mot}. Un autre mot ?').replace('{mot}', word), 'confused')
      } else {
        const ok = grade(cur, word).filter((m) => m === 'ok').length
        say(ok >= 3 ? 'Vous brûlez !' : ok ? `${ok} lettre${ok > 1 ? 's' : ''} à la bonne place.` : 'Pas encore. Regardez les couleurs.', ok >= 3 ? 'excited' : 'thinking')
      }
      return
    }
    if (k === 'BACK') { setCur((c) => c.slice(0, -1)); return }
    if (/^[A-Z]$/.test(k) && cur.length < LEN) setCur((c) => c + k)
  }, [cur, rows, word, lost, say, end, t])

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      // Un bouton hors du clavier du jeu (passer, rejouer, sortir) garde sa touche Entrée.
      if (e.key === 'Enter' && e.target instanceof Element && e.target.closest('button:not(.wd__k), a')) return
      if (e.key === 'Enter') { e.preventDefault(); press('ENTER') }
      else if (e.key === 'Backspace') press('BACK')
      else if (e.key.length === 1) press(plain(e.key))
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [press])

  const again = () => { setWord((w) => pickWord(w)); setRows([]); setCur(''); setLost(false); say('Nouveau mot. Toujours un mot sympa.', 'happy', 'bounce') }

  return (
    <div className="wd">
      <div className="wd__grid" aria-label={`${rows.length} essai${rows.length > 1 ? 's' : ''} sur ${TRIES}`}>
        {Array.from({ length: TRIES }, (_, r) => {
          const g = r < rows.length ? rows[r] : r === rows.length ? cur : ''
          const marks = r < rows.length ? grade(rows[r], word) : null
          return (
            <div key={`${word}-${r}`} className={`wd__row${r === rows.length && bump ? ' is-bump' : ''}`} data-b={r === rows.length ? bump : 0}>
              {Array.from({ length: LEN }, (_, i) => (
                <span key={i} className={`wd__cell${marks ? ` is-${marks[i]}` : g[i] ? ' is-typed' : ''}`} style={{ animationDelay: marks ? `${i * 90}ms` : undefined }}>{g[i] ?? ''}</span>
              ))}
            </div>
          )
        })}
      </div>
      {lost ? (
        <div className="wd__lost">
          <p>Le mot était <b>{word}</b>.</p>
          <button type="button" className="btn btn--ink" onClick={again}>Nouvel essai</button>
          {skip && <button type="button" className="btn btn--line" onClick={skip}>Passer ce jeu</button>}
        </div>
      ) : (
        <div className="wd__kb">
          {ROWS.map((row, i) => (
            <div key={row} className="wd__kr">
              {i === 2 && <button type="button" className="wd__k is-wide" onClick={() => press('ENTER')}>OK</button>}
              {row.split('').map((k) => <button key={k} type="button" className={`wd__k${keyMarks[k] ? ` is-${keyMarks[k]}` : ''}`} onClick={() => press(k)}>{k}</button>)}
              {i === 2 && <button type="button" className="wd__k is-wide" onClick={() => press('BACK')} aria-label="Effacer">⌫</button>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
