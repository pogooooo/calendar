package com.cronos.todoapp.widget

import android.content.Context
import android.graphics.BitmapFactory
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import com.cronos.todoapp.R
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.sin

/** The same still water as the app. Only the outer surface follows wallpaper opacity. */
class OceanStyle(context: Context, density: Float, private val rich: Boolean = true) : CelestialStyle(context, density, rich) {
    override val display: Typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
    override val numeral: Typeface = Fonts.oceanNumeral(context)
    override val titleSpacing = .01f

    private companion object {
        // The launcher repaints for clock ticks. Share the two immutable textures across widget instances.
        val textures = android.util.LruCache<Int, android.graphics.Bitmap>(2)
    }

    override fun frame(c: Canvas, w: Float, h: Float, pal: Palette, alphaPct: Int) {
        val rect = plate(w, h)
        val radius = if (kind == "quickadd") h / 2f else dp(17f)
        val alpha = alphaPct / 100f
        val id = if (pal.dark) R.drawable.ocean_lagoon_dark else R.drawable.ocean_lagoon_light
        val bmp = synchronized(textures) {
            textures.get(id) ?: BitmapFactory.decodeResource(context.resources, id, BitmapFactory.Options().apply { inSampleSize = 2 })
                .also { textures.put(id, it) }
        }
        // Composite the finished material once so low opacity still reveals the wallpaper.
        c.saveLayerAlpha(rect, (alpha * 255).toInt())
        c.drawRoundRect(rect, radius, radius, fill(pal.bg))
        val scale = max(w / bmp.width, max(h, dp(if (busy) 315f else 240f)) / bmp.height)
        val shader = BitmapShader(bmp, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP)
        shader.setLocalMatrix(Matrix().apply {
            setScale(scale, scale)
            postTranslate((w - bmp.width * scale) * .58f, (h - bmp.height * scale) * .42f)
        })
        val water = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG).apply {
            this.shader = shader
            this.alpha = if (rich) 255 else 108
        }
        c.drawRoundRect(rect, radius, radius, water)
        // Leave reflected light at the outer edges and a quiet surface under text.
        val paper = if (pal.dark) 0xFF0D2B31.toInt() else 0xFFDAF1E9.toInt()
        val glaze = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.shader = LinearGradient(0f, h, w, 0f, intArrayOf(
                Palette.withAlpha(paper, if (rich) .87f else .96f),
                Palette.withAlpha(paper, if (rich) .43f else .88f),
                Palette.withAlpha(paper, if (rich) .12f else .31f)
            ), floatArrayOf(0f,.62f,1f), Shader.TileMode.CLAMP)
        }
        c.drawRoundRect(rect, radius, radius, glaze)
        if (rich) {
            val bubbly = Paint(Paint.ANTI_ALIAS_FLAG)
            val cy = if (h < dp(60f)) h * .25f else h * .80f
            val cx = if (h < dp(60f)) w * .58f else w - dp(10f)
            val r = dp(if (h < dp(60f)) 3.2f else 5.8f)
            for (i in 0..1) {
                val x = cx - i * r * 1.6f
                val y = cy - i * r * 1.5f
                val size = if (i == 0) r else r * .43f
                bubbly.shader = android.graphics.RadialGradient(x-size*.22f, y-size*.22f, size*1.35f,
                    intArrayOf(Color.TRANSPARENT, Color.TRANSPARENT, 0x59CEFFF3, 0xAAF1FFFD.toInt()),
                    floatArrayOf(0f,.64f,.91f,1f), Shader.TileMode.CLAMP)
                c.drawCircle(x, y, size, bubbly)
                c.drawArc(RectF(x-size,y-size,x+size,y+size),210f,43f,false,stroke(0xB8F3FFF9.toInt(),.85f))
            }
        }
        val rim = if (pal.dark) 0xFFB3DFD7.toInt() else Color.WHITE
        c.drawRoundRect(rect, radius, radius, stroke(Palette.withAlpha(rim, if (pal.dark) .46f else .83f), .85f))
        c.restore()
    }

    /** Rounded reading surfaces use the app's milky glass by day and blue-grey by night. */
    fun glass(c: Canvas, rect: RectF, pal: Palette, radius: Float, heading: Boolean = false) {
        val tone = if (pal.dark) 0xFF2B4651.toInt() else 0xFFF8FFFB.toInt()
        val strong = if (pal.dark) .83f else .76f
        val soft = if (heading && rich) .20f else if (pal.dark) .68f else .53f
        val glass = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(rect.left, rect.top, rect.right, rect.bottom,
                Palette.withAlpha(tone, strong), Palette.withAlpha(tone, soft), Shader.TileMode.CLAMP)
        }
        c.drawRoundRect(rect, dp(radius), dp(radius), glass)
        if (heading) c.drawRoundRect(rect, dp(radius), dp(radius), stroke(Palette.withAlpha(pal.goldText, .27f), .65f))
    }

    override fun glyph(c: Canvas, x: Float, cy: Float, sizeDp: Float, color: Int): Float {
        // 잔물결 두 줄 — 물 위의 결
        val s = dp(sizeDp)
        val p = stroke(color, 1f).apply { strokeCap = Paint.Cap.ROUND }
        for (k in 0..1) {
            val y = cy - s * 0.2f + k * s * 0.4f
            c.drawPath(Path().apply {
                moveTo(x, y)
                quadTo(x + s * 0.25f, y - s * 0.2f, x + s * 0.5f, y)
                quadTo(x + s * 0.75f, y + s * 0.2f, x + s, y)
            }, p)
        }
        return s
    }

    override fun countdownRing(c: Canvas, cx: Float, cy: Float, r: Float, frac: Float, pal: Palette) {
        // 물 고리 — 옅은 물빛 고리에 지나온 만큼 차오른 물(둥근 끝), 지금 자리에 빛이 맺힌 방울 하나
        val ring = RectF(cx - r, cy - r, cx + r, cy + r)
        c.drawCircle(cx, cy, r, stroke(Palette.withAlpha(pal.gold, if (pal.dark) 0.2f else 0.18f), 3.2f))
        val f = frac.coerceIn(0f, 1f)
        if (f > 0f) c.drawArc(ring, -90f, 360f * f, false, stroke(Palette.withAlpha(pal.gold, 0.85f), 3.2f).apply { strokeCap = Paint.Cap.ROUND })
        val a = -PI / 2 + 2 * PI * f
        val bx = cx + cos(a).toFloat() * r; val by = cy + sin(a).toFloat() * r
        val br = dp(4.4f)
        c.drawCircle(bx, by, br, fill(Palette.withAlpha(if (pal.dark) 0xFF0E2A2E.toInt() else Color.WHITE, 0.92f)))
        c.drawCircle(bx, by, br, stroke(pal.gold, 1.1f))
        c.drawCircle(bx - br * 0.35f, by - br * 0.35f, br * 0.28f, fill(Palette.withAlpha(Color.WHITE, 0.9f)))
    }

    override fun todayMark(c: Canvas, cx: Float, cy: Float, rDp: Float, pal: Palette) {
        c.drawCircle(cx, cy, dp(rDp.coerceAtLeast(1f)), fill(pal.goldText))
    }

    fun taskCheck(c: Canvas, x: Float, y: Float, completed: Boolean, pal: Palette) {
        c.drawCircle(x, y, dp(5.8f), if (completed) fill(pal.goldText) else stroke(Palette.withAlpha(pal.goldText, .7f), 1f))
        if (completed) {
            val mark = Path().apply { moveTo(x-dp(2.8f),y); lineTo(x-dp(.7f),y+dp(2f)); lineTo(x+dp(3f),y-dp(2.2f)) }
            c.drawPath(mark, stroke(pal.bg, 1.2f).apply { strokeCap=Paint.Cap.ROUND; strokeJoin=Paint.Join.ROUND })
        }
    }
}
