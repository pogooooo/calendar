package com.cronos.todoapp.widget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Typeface
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin
import kotlin.random.Random

/**
 * 위젯 화가(WidgetPainter)가 쓰는 붓 한 벌 — 테마 갈래마다 하나.
 *
 * 공용 화가가 정보와 터치 영역을 배치하고, 각 테마의 붓이 표면과 장식을 그린다.
 *
 * 치수는 dp 로 받고, density 는 화가가 만든 붓에 들어 있다.
 */
abstract class WidgetStyle(protected val context: Context, protected val density: Float) {
    /** 제목·머리글 글꼴 */
    abstract val display: Typeface
    /** 숫자만 있는 글(D-12, 눈금 끝 숫자) 글꼴 */
    abstract val numeral: Typeface
    /** 제목의 자간(em). 라틴 대문자 글꼴은 벌리고, 한글 세리프는 좁힌다 */
    abstract val titleSpacing: Float

    /** 월간·주간처럼 날짜 칸이 바탕을 채우는 위젯. */
    var busy: Boolean = false

    /** 그리는 위젯의 종류 — 바탕 무늬를 종류마다 조금 달리 그릴 때(같은 종류는 늘 같은 무늬). 화가가 정한다 */
    var kind: String = ""

    protected fun dp(v: Float): Float = v * density

    protected fun stroke(color: Int, widthDp: Float) = Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color; style = Paint.Style.STROKE; strokeWidth = dp(widthDp) }
    protected fun fill(color: Int) = Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color; style = Paint.Style.FILL }

    /** res/drawable-nodpi 의 그림. 없으면(이름이 바뀌었거나 빠졌으면) null — 그 장식만 빠지고 위젯은 그려진다 */
    protected fun bmp(name: String): Bitmap? = try {
        val id = context.resources.getIdentifier(name, "drawable", context.packageName)
        if (id == 0) null else BitmapFactory.decodeResource(context.resources, id)
    } catch (e: Throwable) { null }

    /** 바탕의 둥근 네모 (테두리 선의 반 굵기만큼 들인다) */
    protected fun plate(w: Float, h: Float): RectF { val inset = dp(0.5f); return RectF(inset, inset, w - inset, h - inset) }
    protected fun rounded(rect: RectF, r: Float) = Path().apply { addRoundRect(rect, r, r, Path.Direction.CW) }

    /** 바탕: 둥근 네모와 테두리. alphaPct 는 위젯 설정의 바탕 불투명도(20..100) */
    abstract fun frame(c: Canvas, w: Float, h: Float, pal: Palette, alphaPct: Int)
    /** 줄 앞 표식·실선 끝 표식. Celestial 은 달(찬 점·빈 고리), Maple 은 잎, Ocean 은 물방울 */
    abstract fun bullet(c: Canvas, cx: Float, cy: Float, rDp: Float, color: Int, filled: Boolean, strokeDp: Float = 1f)
    /** ✦ 자리의 작은 문장. 왼쪽 x 와 세로 가운데를 받고, 그린 폭을 돌려준다 */
    abstract fun glyph(c: Canvas, x: Float, cy: Float, sizeDp: Float, color: Int): Float
    /** 오늘 칸 표시 (주간·월간). 숫자 뒤·둘레에 그린다 */
    abstract fun todayMark(c: Canvas, cx: Float, cy: Float, rDp: Float, pal: Palette)
    /** 월 게이지의 바탕 반원 (눈금·바늘은 화가가 얹는다). 눈금 색을 돌려준다 */
    abstract fun gaugeBase(c: Canvas, cx: Float, cy: Float, r: Float, pal: Palette): Int
    /** 날짜 넘김 화살. cx 는 화살 끝(바깥쪽), right 면 오른쪽을 가리킨다 */
    abstract fun dayArrow(c: Canvas, cx: Float, cy: Float, sizeDp: Float, color: Int, right: Boolean)


    /**
     * 기념일까지의 고리 — frac 은 지난 기념일에서 지금까지 온 만큼(0..1, 1 이면 오늘). 고리 안쪽은 비워 둔다(화가가 D-day 를 얹는다).
     * 갈래마다 꼴이 다르다: Celestial 은 열두 달 눈금의 궤도와 지금 자리의 초승달, Ocean 은 물 고리와 방울. 기본은 옅은 원 위의 진한 호.
     */
    open fun countdownRing(c: Canvas, cx: Float, cy: Float, r: Float, frac: Float, pal: Palette) {
        c.drawCircle(cx, cy, r, stroke(Palette.withAlpha(pal.gold, 0.22f), 2f))
        if (frac > 0f) c.drawArc(RectF(cx - r, cy - r, cx + r, cy + r), -90f, 360f * frac.coerceAtMost(1f), false,
            stroke(pal.gold, 2f).apply { strokeCap = Paint.Cap.ROUND })
    }

    companion object {
        fun of(context: Context, family: String, density: Float): WidgetStyle =
            when (family) {
                "maple" -> MapleStyle(context, density)
                "ocean" -> OceanStyle(context, density)
                "gem" -> GemWidgetStyle(context, density)
                else -> CelestialStyle(context, density)
            }
    }
}

    /**
 * 별·달의 꼴 — Celestial 의 말(직선·달·별·혼천의만, 마름모·사선 없음). 웹의 CelestialOrnaments 와 같은 곡선이다.
 */
object Sky {
    /** 네 갈래 별 — 네 꼭지가 오목하게 모인다 (웹 star4Path) */
    fun star4(cx: Float, cy: Float, r: Float): Path = Path().apply {
        moveTo(cx, cy - r)
        cubicTo(cx + 0.08f * r, cy - 0.24f * r, cx + 0.24f * r, cy - 0.08f * r, cx + r, cy)
        cubicTo(cx + 0.24f * r, cy + 0.08f * r, cx + 0.08f * r, cy + 0.24f * r, cx, cy + r)
        cubicTo(cx - 0.08f * r, cy + 0.24f * r, cx - 0.24f * r, cy + 0.08f * r, cx - r, cy)
        cubicTo(cx - 0.24f * r, cy - 0.08f * r, cx - 0.08f * r, cy - 0.24f * r, cx, cy - r)
        close()
    }

    /**
     * 위상(0 삭 · 0.25 상현 · 0.5 보름 · 0.75 하현)만큼 밝은 쪽 — 북반구에서 보는 대로(차오를 때 오른쪽이 밝다). 웹 litPath 와 같다.
     * 경계(터미네이터)는 가로 반지름 r·|cos 2πp| 의 타원 호. 삭이면 null.
     */
    fun lit(cx: Float, cy: Float, r: Float, phase: Float): Path? {
        val p = ((phase % 1f) + 1f) % 1f
        if (p < 0.005f || p > 0.995f) return null
        val circle = RectF(cx - r, cy - r, cx + r, cy + r)
        if (abs(p - 0.5f) < 0.005f) return Path().apply { addOval(circle, Path.Direction.CW) }
        val rx = r * abs(cos(2.0 * PI * p)).toFloat()
        val path = Path().apply { moveTo(cx, cy - r) }
        // 차오름은 오른쪽 반원, 이지러짐은 왼쪽 반원 (각은 동쪽 0°, 시계 방향 +)
        path.arcTo(circle, 270f, if (p < 0.5f) 180f else -180f)
        if (rx < 0.01f) path.lineTo(cx, cy - r)
        else {
            // 경계는 초승·그믐이면 밝은 쪽으로, 상현·하현을 넘어 둥글면 어두운 쪽으로 부푼다
            val bulgeRight = if (p < 0.5f) p < 0.25f else p < 0.75f
            path.arcTo(RectF(cx - rx, cy - r, cx + rx, cy + r), 90f, if (bulgeRight) -180f else 180f)
        }
        path.close()
        return path
    }
}

/** Celestial의 금선 테와 달의 위상. */
open class CelestialStyle(context: Context, density: Float, private val ornate: Boolean = true) : WidgetStyle(context, density) {
    override val display: Typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
    override val numeral: Typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
    override val titleSpacing = 0f

    override fun frame(c: Canvas, w: Float, h: Float, pal: Palette, alphaPct: Int) {
        val r = dp(if (ornate) 6f else WidgetPainter.RADIUS.toFloat())
        val rect = plate(w, h)
        val alpha = alphaPct / 100f
        val metal = if (pal.dark) pal.gold else pal.goldText
        c.drawRoundRect(rect, r, r, fill(Palette.withAlpha(pal.bg, alpha)))
        c.drawRoundRect(rect, r, r, stroke(Palette.withAlpha(metal, 0.65f * alpha), 0.9f))
        if (!ornate) {
            if (w >= dp(96f) && h >= dp(58f)) {
                val cx = w / 2f
                val y = dp(5.3f)
                c.drawPath(Sky.star4(cx, y, dp(2.5f)), fill(Palette.withAlpha(metal, 0.61f * alpha)))
                val pen = stroke(Palette.withAlpha(metal, 0.32f * alpha), 0.75f)
                c.drawLine(cx - dp(16f), y, cx - dp(6f), y, pen)
                c.drawLine(cx + dp(6f), y, cx + dp(16f), y, pen)
            }
            return
        }
        c.save()
        c.clipPath(rounded(rect, r))
        if (h >= dp(64f) && w >= dp(96f)) engraveSky(c, w, h, metal, alpha)
        if (w >= dp(66f) && h >= dp(36f)) {
            val inner = RectF(rect).apply { inset(dp(4.5f), dp(4.5f)) }
            c.drawRoundRect(inner, dp(1.2f), dp(1.2f), stroke(Palette.withAlpha(metal, 0.46f * alpha), 0.7f))
            val inset = RectF(inner).apply { inset(dp(3.1f), dp(3.1f)) }
            c.drawRoundRect(inset, dp(0.7f), dp(0.7f), stroke(Palette.withAlpha(metal, 0.23f * alpha), 0.55f))
            val seal = fill(Palette.withAlpha(metal, 0.86f * alpha))
            val ys = if (h >= dp(70f)) listOf(inner.top, h / 2f, inner.bottom) else listOf(inner.top, inner.bottom)
            for (y in ys) {
                c.drawPath(Sky.star4(inner.left, y, dp(2.3f)), seal)
                c.drawPath(Sky.star4(inner.right, y, dp(2.3f)), seal)
            }
            val tick = stroke(Palette.withAlpha(metal, 0.39f * alpha), 0.65f)
            val ticks = ((h - dp(40f)) / dp(8f)).toInt()
            for (i in 0 until ticks) {
                val y = dp(24f + 8f * i)
                val length = dp(if (i % 5 == 0) 5.8f else 3f)
                c.drawLine(inner.left, y, inner.left + length, y, tick)
                c.drawLine(inner.right, y, inner.right - length, y, tick)
            }
            if (w >= dp(156f) && h >= dp(63f)) phaseStrip(c, w / 2f, inner.bottom, metal, alpha)
        }
        c.restore()
    }

    /** Desktop CelestialWidgetDecor: the orrery at the top right and sun at the lower edge. */
    private fun engraveSky(c: Canvas, w: Float, h: Float, metal: Int, alpha: Float) {
        val span = min(w, h)
        val cx = w - dp(16f)
        val cy = dp(16f)
        val radius = span * 0.54f
        val orbitAlpha = alpha * if (busy) 0.17f else 0.26f
        val hair = stroke(Palette.withAlpha(metal, orbitAlpha), 0.7f)
        val dash = stroke(Palette.withAlpha(metal, orbitAlpha), 0.66f).apply {
            pathEffect = DashPathEffect(floatArrayOf(dp(1.8f), dp(2.6f)), 0f)
        }
        val solid = fill(Palette.withAlpha(metal, orbitAlpha))
        val rng = Random(kind.hashCode())
        val step = dp(36f)
        val dotCount = (w * h / (step * step)).toInt().coerceIn(7, 54)
        val dot = fill(Palette.withAlpha(metal, alpha * if (busy) 0.17f else 0.33f))
        for (i in 0 until dotCount) {
            val x = dp(9f) + rng.nextFloat() * (w - dp(18f))
            val y = dp(9f) + rng.nextFloat() * (h - dp(18f))
            c.drawCircle(x, y, dp(if (i % 7 == 0) 0.8f else 0.45f), dot)
        }
        for (ratio in listOf(1f, 0.79f, 0.74f, 0.62f)) c.drawCircle(cx, cy, radius * ratio, hair)
        for (ratio in listOf(0.91f, 0.48f)) c.drawCircle(cx, cy, radius * ratio, dash)
        for (i in 0 until 72) {
            val angle = 2.0 * PI * i / 72
            val dx = cos(angle).toFloat()
            val dy = sin(angle).toFloat()
            val mark = radius * if (i % 6 == 0) 0.95f else 0.974f
            c.drawLine(cx + dx * mark, cy + dy * mark, cx + dx * radius, cy + dy * radius, hair)
        }
        val arm = radius * 0.27f
        c.drawCircle(cx, cy, arm, hair)
        c.drawCircle(cx, cy, arm * .86f, hair)
        c.drawOval(cx - arm, cy - arm * .27f, cx + arm, cy + arm * .27f, hair)
        c.drawOval(cx - arm * .3f, cy - arm, cx + arm * .3f, cy + arm, hair)
        c.save()
        c.rotate(-23.4f, cx, cy)
        c.drawOval(cx - arm, cy - arm * .3f, cx + arm, cy + arm * .3f, hair)
        c.restore()
        c.drawCircle(cx, cy, arm * .13f, solid)
        val moonX = cx - radius * .567f
        val moonY = cy + radius * .253f
        val moonR = radius * .041f
        c.drawCircle(moonX, moonY, moonR, hair)
        Sky.lit(moonX, moonY, moonR, 0.62f)?.let { c.drawPath(it, solid) }
        if (busy || h < dp(144f)) return
        val sunR = span * 0.27f
        val sunX = w * .22f + sunR
        val sunY = h - dp(7f)
        val ray = stroke(Palette.withAlpha(metal, 0.12f * alpha), 0.65f)
        c.drawCircle(sunX, sunY, sunR, ray)
        for (i in 0 until 48) {
            val angle = 2.0 * PI * i / 48
            val x = cos(angle).toFloat() * sunR
            val y = sin(angle).toFloat() * sunR
            val outer = if (i % 2 == 0) .88f else .78f
            c.drawLine(sunX + x * .42f, sunY + y * .42f, sunX + x * outer, sunY + y * outer, ray)
        }
        Sky.lit(sunX, sunY, sunR * .31f, 0.76f)?.let { c.drawPath(it, ray) }
    }

    /** The desktop widget's nine moon phases along the bottom frame. */
    private fun phaseStrip(c: Canvas, cx: Float, cy: Float, metal: Int, alpha: Float) {
        val count = 9
        val radius = dp(2.6f)
        val gap = dp(10.8f)
        val ring = stroke(Palette.withAlpha(metal, 0.72f * alpha), 0.72f)
        val lit = fill(Palette.withAlpha(metal, 0.82f * alpha))
        val half = gap * (count - 1) / 2f
        for (i in 0 until count) {
            val x = cx - half + i * gap
            c.drawCircle(x, cy, radius, ring)
            Sky.lit(x, cy, radius, i / (count - 1f))?.let { c.drawPath(it, lit) }
        }
        c.drawPath(Sky.star4(cx - half - dp(10f), cy, dp(3f)), lit)
        c.drawPath(Sky.star4(cx + half + dp(10f), cy, dp(3f)), lit)
    }


    override fun countdownRing(c: Canvas, cx: Float, cy: Float, r: Float, frac: Float, pal: Palette) {
        // 궤도 — 옅은 금선 원에 열두 달 눈금, 지나온 만큼 진한 호, 맨 위(지난 기념일)에 네 갈래 별, 지금 자리에 초승달
        c.drawCircle(cx, cy, r, stroke(Palette.withAlpha(pal.goldText, 0.28f), 1f))
        val tick = stroke(Palette.withAlpha(pal.goldText, 0.50f), 0.85f)
        for (i in 1 until 12) {
            val a = -PI / 2 + 2 * PI * i / 12
            val ca = cos(a).toFloat(); val sa = kotlin.math.sin(a).toFloat()
            c.drawLine(cx + ca * (r - dp(2.2f)), cy + sa * (r - dp(2.2f)), cx + ca * (r + dp(2.2f)), cy + sa * (r + dp(2.2f)), tick)
        }
        val f = frac.coerceIn(0f, 1f)
        if (f > 0f) c.drawArc(RectF(cx - r, cy - r, cx + r, cy + r), -90f, 360f * f, false, stroke(pal.goldText, 1.5f))
        c.drawPath(Sky.star4(cx, cy - r, dp(3.1f)), fill(pal.goldText))
        if (f in 0.02f..0.98f) {
            val a = -PI / 2 + 2 * PI * f
            val mx = cx + cos(a).toFloat() * r; val my = cy + kotlin.math.sin(a).toFloat() * r
            val mr = dp(3.6f)
            c.drawCircle(mx, my, mr + dp(1.2f), fill(pal.bg))
            c.drawCircle(mx, my, mr, stroke(pal.goldText, 0.9f))
            Sky.lit(mx, my, mr, 0.32f)?.let { c.drawPath(it, fill(pal.goldText)) }
        }
    }

    override fun bullet(c: Canvas, cx: Float, cy: Float, rDp: Float, color: Int, filled: Boolean, strokeDp: Float) {
        // 찬 점(보름) — 끝낸 것, 빈 고리(삭) — 안 끝낸 것. 웹의 dotMark·ringMark 와 같은 말
        val r = dp(rDp) * 0.8f
        if (filled) c.drawCircle(cx, cy, r, fill(color)) else c.drawCircle(cx, cy, r, stroke(color, strokeDp))
    }

    override fun glyph(c: Canvas, x: Float, cy: Float, sizeDp: Float, color: Int): Float {
        val s = dp(sizeDp)
        c.drawPath(Sky.star4(x + s / 2f, cy, s * 0.5f), fill(color))
        return s
    }

    override fun todayMark(c: Canvas, cx: Float, cy: Float, rDp: Float, pal: Palette) {
        val r = dp(rDp - 1f)
        val edge = stroke(pal.goldText, 0.85f).apply { strokeCap = Paint.Cap.ROUND }
        val arc = RectF(cx - r, cy - r, cx + r, cy + r)
        c.drawArc(arc, 198f, 144f, false, edge)
        c.drawArc(arc, 18f, 144f, false, edge)
    }

    override fun dayArrow(c: Canvas, cx: Float, cy: Float, sizeDp: Float, color: Int, right: Boolean) {
        // 가는 꺾쇠 하나 — 앱의 달력 앞·뒤와 같은 말
        val s = dp(sizeDp)
        val dir = if (right) -1f else 1f
        val p = stroke(color, 1.2f).apply { strokeCap = Paint.Cap.ROUND; strokeJoin = Paint.Join.ROUND }
        c.drawPath(Path().apply {
            moveTo(cx + dir * s * 0.5f, cy - s * 0.5f)
            lineTo(cx - dir * s * 0.1f, cy)
            lineTo(cx + dir * s * 0.5f, cy + s * 0.5f)
        }, p)
    }

    override fun gaugeBase(c: Canvas, cx: Float, cy: Float, r: Float, pal: Palette): Int {
        val outer = RectF(cx - r, cy - r, cx + r, cy + r)
        val celestial = pal.family == "celestial"
        val metal = if (celestial) pal.goldText else pal.gold
        val rimAlpha = if (celestial) 0.52f else if (pal.dark) 0.5f else 0.7f
        c.drawArc(outer, 180f, 180f, false, stroke(Palette.withAlpha(metal, rimAlpha), 1f))
        if (ornate) {
            val r2 = r * 0.56f
            val innerAlpha = if (celestial) 0.27f else if (pal.dark) 0.28f else 0.4f
            c.drawArc(RectF(cx - r2, cy - r2, cx + r2, cy + r2), 180f, 180f, false,
                stroke(Palette.withAlpha(metal, innerAlpha), if (celestial) 0.75f else 1f))
        }
        return metal
    }
}
