import { useEffect, useRef, useCallback } from 'react'
import { X } from 'lucide-react'

const W = 560
const H = 840
const PADDLE_R = 36
const PUCK_R = 22
const GOAL_RATIO = 0.38
const WIN_SCORE = 7
const FRICTION = 0.985
const WALL_BOUNCE = 0.75
const PADDLE_BOUNCE = 1.05

interface Vec2 { x: number; y: number }

interface GameState {
  player: Vec2
  playerVel: Vec2
  ai: Vec2
  aiVel: Vec2
  puck: Vec2
  puckVel: Vec2
  pScore: number
  aScore: number
  phase: 'countdown' | 'playing' | 'scored' | 'gameover'
  scoredTimer: number
  countdown: number
  lastScorer: 'player' | 'ai' | null
}

function spawnPuck(toward: 'player' | 'ai'): Vec2 {
  const angle = (toward === 'player' ? 1 : -1) * (Math.PI / 2 + (Math.random() - 0.5) * 0.6)
  const speed = 6 + Math.random() * 2
  return { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed }
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v))
}

function dist(a: Vec2, b: Vec2) {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy)
}

function initState(): GameState {
  return {
    player: { x: W / 2, y: H * 0.82 },
    playerVel: { x: 0, y: 0 },
    ai: { x: W / 2, y: H * 0.18 },
    aiVel: { x: 0, y: 0 },
    puck: { x: W / 2, y: H / 2 },
    puckVel: spawnPuck('player'),
    pScore: 0,
    aScore: 0,
    phase: 'countdown',
    scoredTimer: 0,
    countdown: 3,
    lastScorer: null,
  }
}

function resetRound(s: GameState, nextServer: 'player' | 'ai') {
  s.puck = { x: W / 2, y: H / 2 }
  s.puckVel = spawnPuck(nextServer)
  s.player = { x: W / 2, y: H * 0.82 }
  s.playerVel = { x: 0, y: 0 }
  s.ai = { x: W / 2, y: H * 0.18 }
  s.aiVel = { x: 0, y: 0 }
  s.phase = 'countdown'
  s.scoredTimer = 0
  s.countdown = 3
}

export function AirHockey({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef<GameState>(initState())
  const rafRef = useRef(0)
  const prevMouse = useRef({ x: W / 2, y: H * 0.82 })
  const curMouse = useRef({ x: W / 2, y: H * 0.82 })
  const lastTs = useRef(0)
  const countdownTs = useRef(0)

  const getCanvasPos = useCallback((canvas: HTMLCanvasElement, clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = W / rect.width
    const scaleY = H / rect.height
    return {
      x: clamp((clientX - rect.left) * scaleX, PADDLE_R, W - PADDLE_R),
      y: clamp((clientY - rect.top) * scaleY, H / 2 + PADDLE_R, H - PADDLE_R),
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const goalW = W * GOAL_RATIO
    const goalX1 = (W - goalW) / 2
    const goalX2 = goalX1 + goalW

    function drawField() {
      // Background
      ctx.fillStyle = '#0a0a14'
      ctx.fillRect(0, 0, W, H)

      // Rink border glow
      ctx.save()
      ctx.shadowColor = '#4f46e5'
      ctx.shadowBlur = 24
      ctx.strokeStyle = '#6366f1'
      ctx.lineWidth = 3
      const r = 30
      ctx.beginPath()
      ctx.moveTo(r, 0)
      ctx.lineTo(W - r, 0)
      ctx.arcTo(W, 0, W, r, r)
      ctx.lineTo(W, H - r)
      ctx.arcTo(W, H, W - r, H, r)
      ctx.lineTo(r, H)
      ctx.arcTo(0, H, 0, H - r, r)
      ctx.lineTo(0, r)
      ctx.arcTo(0, 0, r, 0, r)
      ctx.closePath()
      ctx.stroke()
      ctx.restore()

      // Center line
      ctx.save()
      ctx.setLineDash([12, 8])
      ctx.strokeStyle = 'rgba(99,102,241,0.4)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(10, H / 2)
      ctx.lineTo(W - 10, H / 2)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.restore()

      // Center circle
      ctx.save()
      ctx.strokeStyle = 'rgba(99,102,241,0.4)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(W / 2, H / 2, 70, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // Center dot
      ctx.fillStyle = 'rgba(99,102,241,0.5)'
      ctx.beginPath()
      ctx.arc(W / 2, H / 2, 5, 0, Math.PI * 2)
      ctx.fill()

      // Goals - top (AI)
      ctx.save()
      ctx.shadowColor = '#f43f5e'
      ctx.shadowBlur = 16
      ctx.strokeStyle = '#f43f5e'
      ctx.lineWidth = 5
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(goalX1, 0)
      ctx.lineTo(goalX1, 18)
      ctx.moveTo(goalX2, 0)
      ctx.lineTo(goalX2, 18)
      ctx.stroke()
      ctx.restore()

      // Goals - bottom (Player)
      ctx.save()
      ctx.shadowColor = '#818cf8'
      ctx.shadowBlur = 16
      ctx.strokeStyle = '#818cf8'
      ctx.lineWidth = 5
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(goalX1, H)
      ctx.lineTo(goalX1, H - 18)
      ctx.moveTo(goalX2, H)
      ctx.lineTo(goalX2, H - 18)
      ctx.stroke()
      ctx.restore()
    }

    function drawPaddle(pos: Vec2, color: string, glowColor: string) {
      ctx.save()
      ctx.shadowColor = glowColor
      ctx.shadowBlur = 30
      const grad = ctx.createRadialGradient(pos.x, pos.y, 4, pos.x, pos.y, PADDLE_R)
      grad.addColorStop(0, color)
      grad.addColorStop(1, glowColor + '88')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(pos.x, pos.y, PADDLE_R, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.stroke()
      // Inner ring
      ctx.shadowBlur = 0
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(pos.x, pos.y, PADDLE_R * 0.55, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }

    function drawPuck(pos: Vec2) {
      ctx.save()
      ctx.shadowColor = '#e0e7ff'
      ctx.shadowBlur = 24
      const grad = ctx.createRadialGradient(pos.x - 5, pos.y - 5, 2, pos.x, pos.y, PUCK_R)
      grad.addColorStop(0, '#c7d2fe')
      grad.addColorStop(1, '#4f46e5')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(pos.x, pos.y, PUCK_R, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.restore()
    }

    function drawScores(s: GameState) {
      ctx.save()
      ctx.font = 'bold 28px "SF Pro Display", system-ui, sans-serif'
      ctx.textAlign = 'center'

      // AI score (top)
      ctx.fillStyle = '#f43f5e'
      ctx.shadowColor = '#f43f5e'
      ctx.shadowBlur = 12
      ctx.fillText(`${s.aScore}`, W / 2, H / 2 - 22)

      // Player score (bottom)
      ctx.fillStyle = '#818cf8'
      ctx.shadowColor = '#818cf8'
      ctx.shadowBlur = 12
      ctx.fillText(`${s.pScore}`, W / 2, H / 2 + 42)

      ctx.restore()
    }

    function drawOverlay(s: GameState) {
      if (s.phase === 'countdown') {
        ctx.save()
        ctx.fillStyle = 'rgba(0,0,0,0.5)'
        ctx.fillRect(0, 0, W, H)
        ctx.font = 'bold 100px system-ui'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = '#e0e7ff'
        ctx.shadowColor = '#6366f1'
        ctx.shadowBlur = 40
        const label = s.countdown > 0 ? String(s.countdown) : 'GO!'
        ctx.fillText(label, W / 2, H / 2)
        ctx.restore()
      }

      if (s.phase === 'scored') {
        const alpha = Math.min(1, s.scoredTimer / 30) * Math.max(0, 1 - (s.scoredTimer - 90) / 30)
        ctx.save()
        ctx.globalAlpha = alpha
        ctx.fillStyle = 'rgba(0,0,0,0.4)'
        ctx.fillRect(0, 0, W, H)
        ctx.font = 'bold 56px system-ui'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        if (s.lastScorer === 'player') {
          ctx.fillStyle = '#818cf8'
          ctx.shadowColor = '#818cf8'
        } else {
          ctx.fillStyle = '#f43f5e'
          ctx.shadowColor = '#f43f5e'
        }
        ctx.shadowBlur = 40
        ctx.fillText('GOAL!', W / 2, H / 2)
        ctx.restore()
      }

      if (s.phase === 'gameover') {
        ctx.save()
        ctx.fillStyle = 'rgba(0,0,0,0.75)'
        ctx.fillRect(0, 0, W, H)
        const won = s.pScore >= WIN_SCORE
        ctx.font = 'bold 52px system-ui'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = won ? '#818cf8' : '#f43f5e'
        ctx.shadowColor = won ? '#818cf8' : '#f43f5e'
        ctx.shadowBlur = 40
        ctx.fillText(won ? 'YOU WIN!' : 'AI WINS!', W / 2, H / 2 - 30)
        ctx.font = '22px system-ui'
        ctx.fillStyle = '#9ca3af'
        ctx.shadowBlur = 0
        ctx.fillText('Click or tap to play again', W / 2, H / 2 + 40)
        ctx.restore()
      }
    }

    function update(s: GameState, dt: number) {
      if (s.phase === 'gameover') return

      if (s.phase === 'countdown') {
        countdownTs.current += dt
        if (countdownTs.current >= 1000) {
          countdownTs.current = 0
          s.countdown--
          if (s.countdown < 0) {
            s.phase = 'playing'
          }
        }
        // Move player paddle even during countdown
        const mx = curMouse.current.x
        const my = curMouse.current.y
        s.player.x += (mx - s.player.x) * 0.2
        s.player.y += (my - s.player.y) * 0.2
        s.player.x = clamp(s.player.x, PADDLE_R, W - PADDLE_R)
        s.player.y = clamp(s.player.y, H / 2 + PADDLE_R, H - PADDLE_R)
        return
      }

      if (s.phase === 'scored') {
        s.scoredTimer++
        if (s.scoredTimer >= 120) {
          const next: 'player' | 'ai' = s.lastScorer === 'player' ? 'ai' : 'player'
          if (s.pScore >= WIN_SCORE || s.aScore >= WIN_SCORE) {
            s.phase = 'gameover'
          } else {
            resetRound(s, next)
            countdownTs.current = 0
          }
        }
        return
      }

      // --- Player paddle ---
      const targetX = curMouse.current.x
      const targetY = curMouse.current.y
      const pvx = (targetX - s.player.x) * 0.28
      const pvy = (targetY - s.player.y) * 0.28
      s.playerVel = { x: pvx, y: pvy }
      s.player.x = clamp(s.player.x + pvx, PADDLE_R, W - PADDLE_R)
      s.player.y = clamp(s.player.y + pvy, H / 2 + PADDLE_R, H - PADDLE_R)

      // --- AI paddle ---
      const aiSpeed = 5.5 + Math.min(s.aScore * 0.3, 2)
      let aiTargetX = s.ai.x
      let aiTargetY = s.ai.y

      if (s.puck.y < H / 2) {
        // Puck in AI territory - chase to intercept
        const timeToReach = dist(s.puck, s.ai) / (Math.abs(s.puckVel.y) + 0.1)
        aiTargetX = clamp(s.puck.x + s.puckVel.x * timeToReach * 0.5, PADDLE_R, W - PADDLE_R)
        aiTargetY = clamp(s.puck.y - PADDLE_R * 1.2, PADDLE_R, H / 2 - PADDLE_R)
      } else {
        // Puck in player territory - return to defense
        aiTargetX = W / 2
        aiTargetY = H * 0.18
      }

      const aiDx = aiTargetX - s.ai.x
      const aiDy = aiTargetY - s.ai.y
      const aiDist = Math.sqrt(aiDx * aiDx + aiDy * aiDy)
      if (aiDist > 1) {
        const aiMove = Math.min(aiSpeed, aiDist)
        const aiVx = (aiDx / aiDist) * aiMove
        const aiVy = (aiDy / aiDist) * aiMove
        s.aiVel = { x: aiVx, y: aiVy }
        s.ai.x = clamp(s.ai.x + aiVx, PADDLE_R, W - PADDLE_R)
        s.ai.y = clamp(s.ai.y + aiVy, PADDLE_R, H / 2 - PADDLE_R)
      }

      // --- Puck physics ---
      s.puck.x += s.puckVel.x
      s.puck.y += s.puckVel.y
      s.puckVel.x *= FRICTION
      s.puckVel.y *= FRICTION

      // Wall bounces (left/right)
      if (s.puck.x - PUCK_R <= 0) {
        s.puck.x = PUCK_R
        s.puckVel.x = Math.abs(s.puckVel.x) * WALL_BOUNCE
      }
      if (s.puck.x + PUCK_R >= W) {
        s.puck.x = W - PUCK_R
        s.puckVel.x = -Math.abs(s.puckVel.x) * WALL_BOUNCE
      }

      // Top wall (AI goal area)
      if (s.puck.y - PUCK_R <= 0) {
        if (s.puck.x >= goalX1 && s.puck.x <= goalX2) {
          // PLAYER SCORES!
          s.pScore++
          s.lastScorer = 'player'
          s.phase = 'scored'
          s.scoredTimer = 0
          return
        }
        s.puck.y = PUCK_R
        s.puckVel.y = Math.abs(s.puckVel.y) * WALL_BOUNCE
      }

      // Bottom wall (Player goal area)
      if (s.puck.y + PUCK_R >= H) {
        if (s.puck.x >= goalX1 && s.puck.x <= goalX2) {
          // AI SCORES!
          s.aScore++
          s.lastScorer = 'ai'
          s.phase = 'scored'
          s.scoredTimer = 0
          return
        }
        s.puck.y = H - PUCK_R
        s.puckVel.y = -Math.abs(s.puckVel.y) * WALL_BOUNCE
      }

      // Paddle-puck collisions
      collidePaddlePuck(s.player, s.playerVel, s.puck, s.puckVel)
      collidePaddlePuck(s.ai, s.aiVel, s.puck, s.puckVel)

      // Clamp puck speed
      const speed = Math.sqrt(s.puckVel.x ** 2 + s.puckVel.y ** 2)
      const maxSpeed = 16
      const minSpeed = 3
      if (speed > maxSpeed) {
        s.puckVel.x = (s.puckVel.x / speed) * maxSpeed
        s.puckVel.y = (s.puckVel.y / speed) * maxSpeed
      }
      if (speed < minSpeed && speed > 0.1) {
        s.puckVel.x = (s.puckVel.x / speed) * minSpeed
        s.puckVel.y = (s.puckVel.y / speed) * minSpeed
      }
    }

    function collidePaddlePuck(paddle: Vec2, paddleVel: Vec2, puck: Vec2, puckVel: Vec2) {
      const minDist = PADDLE_R + PUCK_R
      const dx = puck.x - paddle.x
      const dy = puck.y - paddle.y
      const d = Math.sqrt(dx * dx + dy * dy)
      if (d < minDist && d > 0) {
        const nx = dx / d
        const ny = dy / d
        // Push puck out
        const overlap = minDist - d
        puck.x += nx * overlap
        puck.y += ny * overlap
        // Relative velocity along normal
        const relVx = puckVel.x - paddleVel.x
        const relVy = puckVel.y - paddleVel.y
        const relVn = relVx * nx + relVy * ny
        if (relVn < 0) {
          const impulse = -relVn * PADDLE_BOUNCE
          puckVel.x += nx * impulse + paddleVel.x * 0.5
          puckVel.y += ny * impulse + paddleVel.y * 0.5
        }
      }
    }

    function render(s: GameState) {
      ctx.clearRect(0, 0, W, H)
      drawField()
      drawScores(s)
      drawPaddle(s.ai, '#fb7185', '#f43f5e')
      drawPaddle(s.player, '#a5b4fc', '#6366f1')
      drawPuck(s.puck)
      drawOverlay(s)
    }

    function loop(ts: number) {
      const dt = Math.min(ts - lastTs.current, 50)
      lastTs.current = ts
      const s = stateRef.current
      update(s, dt)
      render(s)
      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame((ts) => {
      lastTs.current = ts
      rafRef.current = requestAnimationFrame(loop)
    })

    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = W / rect.width
    const scaleY = H / rect.height
    curMouse.current = {
      x: clamp((e.clientX - rect.left) * scaleX, PADDLE_R, W - PADDLE_R),
      y: clamp((e.clientY - rect.top) * scaleY, H / 2 + PADDLE_R, H - PADDLE_R),
    }
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return
    const touch = e.touches[0]
    const rect = canvas.getBoundingClientRect()
    const scaleX = W / rect.width
    const scaleY = H / rect.height
    curMouse.current = {
      x: clamp((touch.clientX - rect.left) * scaleX, PADDLE_R, W - PADDLE_R),
      y: clamp((touch.clientY - rect.top) * scaleY, H / 2 + PADDLE_R, H - PADDLE_R),
    }
  }, [])

  const handleClick = useCallback(() => {
    const s = stateRef.current
    if (s.phase === 'gameover') {
      stateRef.current = initState()
      countdownTs.current = 0
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative flex flex-col items-center gap-3">
        {/* Header */}
        <div className="flex items-center justify-between w-full px-1">
          <div className="flex items-center gap-3">
            <span className="text-[#818cf8] text-sm font-semibold tracking-widest uppercase">Air Hockey</span>
            <span className="text-xs text-[#4b5563]">First to {WIN_SCORE}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6b7280] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Labels */}
        <div className="flex justify-between w-full px-1 text-xs">
          <span className="text-[#f43f5e] font-medium tracking-wide">AI</span>
          <span className="text-[#818cf8] font-medium tracking-wide">YOU</span>
        </div>

        {/* Canvas */}
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="rounded-2xl cursor-none touch-none"
          style={{ width: 'min(90vw, 420px)', height: 'auto' }}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          onClick={handleClick}
          onTouchStart={handleClick}
        />

        <p className="text-xs text-[#4b5563]">マウス/タッチでパドルを操作</p>
      </div>
    </div>
  )
}
