package com.cronos.todoapp.widget

import android.content.Context
import android.graphics.BitmapFactory
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import com.cronos.todoapp.R

/** The Maple desktop folio’s paper, warm rules and memo bookmark. */
class MapleStyle(context: Context, density: Float, private val ornate: Boolean = true) : WidgetStyle(context, density) {
    override val display: Typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
    override val numeral: Typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
    override val titleSpacing = 0f

    private val paper by lazy { BitmapFactory.decodeResource(context.resources, R.drawable.maple_notebook_paper) }
    private val redLeaf by lazy { BitmapFactory.decodeResource(context.resources, R.drawable.maple_leaf_red) }

    override fun frame(c: Canvas, w: Float, h: Float, pal: Palette, alphaPct: Int) {
        val rect = plate(w, h)
        val corner = dp(if (ornate) 9f else 12f)
        val alpha = alphaPct / 100f
        val paperColor = when {
            pal.dark -> 0xFF422920.toInt()
            pal.vintage -> 0xFFE6D2A6.toInt()
            else -> 0xFFFAF0E1.toInt()
        }
        val edge = when {
            pal.dark -> 0xFFC58D69.toInt()
            pal.vintage -> 0xFF966542.toInt()
            else -> 0xFFA56B53.toInt()
        }
        c.save()
        c.clipPath(rounded(rect, corner))
        c.drawRect(rect, fill(Palette.withAlpha(paperColor, alpha)))
        paper?.let { texture ->
            val shader = BitmapShader(texture, Shader.TileMode.MIRROR, Shader.TileMode.MIRROR)
            val scale = dp(500f) / texture.width
            shader.setLocalMatrix(Matrix().apply { setScale(scale, scale) })
            val grain = if (pal.dark) 0.07f else 0.24f
            val brush = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG).apply {
                this.shader = shader
                this.alpha = (grain * (if (ornate) 1f else 0.26f) * alpha * 255).toInt()
            }
            c.drawRect(rect, brush)
        }
        if (ornate) {
            val washColor = when {
                pal.dark -> 0xFF211310.toInt()
                pal.vintage -> 0xFF805226.toInt()
                else -> 0xFFB78665.toInt()
            }
            c.drawRect(rect, Paint().apply {
                shader = LinearGradient(0f, 0f, w, h, intArrayOf(
                    Palette.withAlpha(washColor, 0.16f * alpha),
                    Palette.withAlpha(washColor, 0f),
                    Palette.withAlpha(washColor, 0.12f * alpha),
                ), floatArrayOf(0f, 0.55f, 1f), Shader.TileMode.CLAMP)
            })
            val edgeInset = dp(2.5f)
            val inner = RectF(rect).apply { inset(edgeInset, edgeInset) }
            c.drawRoundRect(inner, corner - edgeInset, corner - edgeInset, stroke(Palette.withAlpha(edge, 0.29f * alpha), 0.7f))
            if (kind == "anniversary" && w >= dp(120f) && h >= dp(92f)) {
                redLeaf?.let { image ->
                    val size = dp(18f)
                    val x = w - dp(14f) - size
                    val y = dp(12f)
                    c.drawBitmap(image, null, RectF(x, y, x + size, y + size), Paint(Paint.FILTER_BITMAP_FLAG).apply {
                        this.alpha = (220 * alpha).toInt()
                    })
                }
            }
        } else if (h >= dp(66f)) {
            val pen = stroke(Palette.withAlpha(edge, 0.38f * alpha), 0.75f)
            val y = h - dp(5f)
            c.drawLine(dp(14f), y, dp(26f), y, pen)
            c.drawLine(w - dp(26f), y, w - dp(14f), y, pen)
        }
        c.restore()
        c.drawRoundRect(rect, corner, corner, stroke(Palette.withAlpha(edge, 0.73f * alpha), 0.85f))
    }

    fun memoBookmark(c: Canvas, right: Float, top: Float, pal: Palette) {
        val w = dp(8f)
        val h = dp(19f)
        val color = when {
            pal.dark -> 0xFF68342D.toInt()
            pal.vintage -> 0xFF65472E.toInt()
            else -> 0xFF80382F.toInt()
        }
        val tab = Path().apply {
            moveTo(right - w, top)
            lineTo(right, top)
            lineTo(right, top + h)
            lineTo(right - w / 2f, top + h - dp(3.3f))
            lineTo(right - w, top + h)
            close()
        }
        c.drawPath(tab, fill(color))
        c.save()
        c.clipPath(tab)
        val weave = stroke(0x33EDC38E, 0.65f)
        for (i in 1..4) {
            val x = right - w + w * i / 5f
            c.drawLine(x, top, x + dp(1.5f), top + h, weave)
        }
        c.restore()
    }

    override fun bullet(c: Canvas, cx: Float, cy: Float, rDp: Float, color: Int, filled: Boolean, strokeDp: Float) {
        if (rDp <= 2.5f) {
            c.drawCircle(cx, cy, dp(rDp * 0.68f), if (filled) fill(color) else stroke(color, strokeDp))
            return
        }
        val scale = dp(rDp) / 10f
        val leaf = Path(LEAF).apply {
            transform(Matrix().apply { setScale(scale, scale); postTranslate(cx - 12f * scale, cy - 11f * scale) })
        }
        c.drawPath(leaf, if (filled) fill(color) else stroke(color, strokeDp).apply { strokeJoin = Paint.Join.ROUND })
    }

    override fun glyph(c: Canvas, x: Float, cy: Float, sizeDp: Float, color: Int): Float {
        val size = dp(sizeDp)
        bullet(c, x + size / 2f, cy, sizeDp / 2f, color, true)
        return size
    }

    override fun todayMark(c: Canvas, cx: Float, cy: Float, rDp: Float, pal: Palette) {
        val r = dp(rDp)
        val path = Path(LEAF).apply {
            val scale = r / 9f
            transform(Matrix().apply { setScale(scale, scale); postTranslate(cx - 12f * scale, cy - 11f * scale) })
        }
        c.drawPath(path, fill(Palette.withAlpha(pal.gold, if (pal.dark) 0.19f else 0.13f)))
        c.drawPath(path, stroke(Palette.withAlpha(pal.goldText, 0.58f), 0.75f).apply { strokeJoin = Paint.Join.ROUND })
    }

    override fun dayArrow(c: Canvas, cx: Float, cy: Float, sizeDp: Float, color: Int, right: Boolean) {
        val d = if (right) 1 else -1
        val size = dp(sizeDp)
        val tip = cx + d * size * 0.26f
        val tail = tip - d * size
        val pen = stroke(color, 0.95f).apply { strokeCap = Paint.Cap.ROUND; strokeJoin = Paint.Join.ROUND }
        c.drawPath(Path().apply {
            moveTo(tip - d * size * 0.34f, cy - size * 0.34f)
            lineTo(tip, cy)
            lineTo(tip - d * size * 0.34f, cy + size * 0.34f)
            moveTo(tip, cy)
            lineTo(tail, cy)
        }, pen)
    }

    override fun gaugeBase(c: Canvas, cx: Float, cy: Float, r: Float, pal: Palette): Int = pal.goldText

    companion object {
        // The stemless stamp used by the Maple folio controls (styles/maple/ink.ts).
        private val LEAF = Path().apply {
            moveTo(12f, 2.1f)
            cubicTo(13f, 5.3f, 14f, 5.2f, 15.9f, 4.3f)
            cubicTo(15.5f, 6.7f, 15f, 8.1f, 16.1f, 8.4f)
            cubicTo(17.6f, 8f, 19.2f, 7.1f, 21.6f, 7.7f)
            cubicTo(20.9f, 9.2f, 21f, 10.7f, 22.2f, 12.2f)
            cubicTo(19.7f, 13.1f, 18.2f, 14f, 18.8f, 15.2f)
            lineTo(21f, 16.2f)
            cubicTo(18f, 16.3f, 17.4f, 18.2f, 16.8f, 20f)
            cubicTo(14.4f, 19.2f, 13.2f, 18.3f, 12f, 17.2f)
            cubicTo(10.8f, 18.3f, 9.6f, 19.2f, 7.2f, 20f)
            cubicTo(6.6f, 18.2f, 6f, 16.3f, 3f, 16.2f)
            lineTo(5.2f, 15.2f)
            cubicTo(5.8f, 14f, 4.3f, 13.1f, 1.8f, 12.2f)
            cubicTo(3f, 10.7f, 3.1f, 9.2f, 2.4f, 7.7f)
            cubicTo(4.8f, 7.1f, 6.4f, 8f, 7.9f, 8.4f)
            cubicTo(9f, 8.1f, 8.5f, 6.7f, 8.1f, 4.3f)
            cubicTo(10f, 5.2f, 11f, 5.3f, 12f, 2.1f)
            close()
        }
    }
}
