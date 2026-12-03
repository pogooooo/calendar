package com.cronos.todoapp.widget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.DashPathEffect
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import android.text.TextUtils
import java.util.Calendar
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

/**
 * 위젯 화가 — 위젯 한 종류를 그림(Bitmap) 한 장으로 그린다.
 *
 * 홈 위젯(RemoteViews)은 TextView·ImageView 정도만 실을 수 있고 글꼴도 시스템 것뿐이다.
 * 그래서 앱 화면과 같은 말(제 글꼴·표식·실선·반원 눈금)을 내려면 앱이 그림으로
 * 그려서 ImageView 에 얹는 수밖에 없다. 누르는 자리는 그림 위에 투명한 칸(widget_canvas.xml)을
 * 겹쳐 두는데, 그 칸의 위치는 여기의 치수(PAD·HDR_H·ROW_H)와 같아야 한다.
 *
 * 터치 영역과 데이터는 공통으로 쓰고, 판의 성격에 따라 각 영역의 읽는 순서와 장식을 정한다.
 * 치수는 전부 dp 로 적고 그릴 때 density 를 곱한다.
 */
class WidgetPainter(
    context: Context,
    private val pal: Palette,
    /** 바탕 불투명도 20..100 */
    private val alphaPct: Int,
    private val snap: Snapshot?,
    private val now: Long = System.currentTimeMillis(),
    /**
     * 화살표를 눌러 몇 칸 옮겼나. 한 칸의 크기는 종류마다 다르다 — 오늘 위젯은 하루, 주간은 한 주, 월간은 한 달.
     * 옮긴 "지금"(shifted)으로 그리므로 날짜·목록·표식이 한꺼번에 따라간다.
     * 시각이 중요한 위젯(지금·다음, 하루 진행)은 늘 0 이다.
     */
    private val steps: Int = 0,
    private val presentationStyle: String = "simple",
) {
    class Painted(
        val bitmap: Bitmap,
        /** 줄 목록형 위젯: 줄마다 누르면 갈 링크 (없으면 root 로) */
        val rowLinks: List<String?> = emptyList(),
        /** 주간 7칸 / 월간 42칸 */
        val cellLinks: List<String?> = emptyList(),
        val overlay: Overlay = Overlay.NONE,
        /** 월간: 이 달이 몇 줄인가 (5 또는 6). 겹칸의 여섯째 줄을 숨길지 정한다 */
        val monthRows: Int = 6,
        val dateNavigation: Boolean = false,
        val topInsetDp: Int = 0,
    )
    enum class Overlay { NONE, ROWS, WEEK, MONTH }

    // 그림의 해상도. 너무 크면 런처에 넘길 때 무겁다 — 2x 면 충분히 또렷하다
    private val density: Float = min(context.resources.displayMetrics.density, 2.0f)
    private val celestial = pal.family == "celestial"
    private val maple = pal.family == "maple"
    private val folio = maple || celestial
    private var showArrows = false
    private val ornate = presentationStyle == "ornate"
    private val style: WidgetStyle = when {
        celestial -> CelestialStyle(context, density, ornate)
        maple -> MapleStyle(context, density, ornate)
        pal.family == "ocean" -> OceanStyle(context, density, ornate)
        ornate -> WidgetStyle.of(context, pal.family, density)
        else -> SimpleStyle(context, density, pal.family)
    }
    private val ocean = style as? OceanStyle
    private val readingAccent = if (celestial) pal.goldText else pal.gold
    /** 제목·머리글 글꼴 — 갈래의 것 */
    private val orbit: Typeface = style.display
    private val sans: Typeface = Typeface.SANS_SERIF
    private val sansMedium: Typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)

    private fun dp(v: Float): Float = v * density
    private fun dp(v: Int): Float = v * density

    // ── 공통 치수 (dp) — widget_canvas.xml 의 겹칸과 같아야 한다 ──
    companion object {
        const val PAD_X = 14
        const val PAD_T = 12
        const val PAD_B = 12
        /** 머리글(제목 + 밑줄) 높이. 내용은 PAD_T + HDR_H 부터 */
        const val HDR_H = 26
        const val ROW_H = 26
        /** 월간의 요일 이름 줄 */
        const val NAMES_H = 16
        const val RADIUS = 18
        /** 날짜 넘김 화살의 크기와, 머리글 글이 그만큼 안으로 들어가는 폭 (dp) */
        const val ARROW_W = 9
        const val ARROW_INSET = 22f
        const val MAX_ROWS = 6
        /** 월간 위젯이 칸에 일정 이름을 적을 때: 날짜 숫자 자리와 한 줄 높이 (dp) */
        const val MONTH_NUMBER_H = 17f
        const val MONTH_LINE_H = 11f
        private val ROMAN = arrayOf("I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII")
    }

    /** 옮겨 보는 위젯의 "지금". paint() 가 종류에 맞는 칸 크기로 정한다 */
    private var shifted: Long = now

    fun paint(kind: String, wDp: Int, hDp: Int): Painted {
        shifted = when (kind) {
            "today" -> Calendar.getInstance(snap?.timeZone ?: java.util.TimeZone.getDefault()).apply {
                timeInMillis = now
                add(Calendar.DAY_OF_MONTH, steps)
            }.timeInMillis
            "week" -> now + steps * 7L * Snapshot.DAY_MS
            else -> now + steps * Snapshot.DAY_MS
        }
        showArrows = (kind == "today" || kind == "week" || kind == "month") && (!folio || (wDp >= 145 && hDp >= 64))
        val w = dp(wDp).toInt().coerceAtLeast(1)
        val h = dp(hDp).toInt().coerceAtLeast(1)
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val c = Canvas(bmp)
        // 칸이 판을 채우는 위젯은 바탕의 큰 그림을 줄인다 (붓이 본다)
        style.busy = kind == "month" || kind == "week"
        style.kind = kind
        frame(c, w.toFloat(), h.toFloat())
        val s = snap ?: run { emptyState(c, h.toFloat()); return Painted(bmp) }
        val minContentHeight = when (kind) {
            "month" -> 135
            "week" -> 85
            "today" -> 96
            "challenge", "project" -> 76
            "quickadd" -> 0
            else -> 70
        }
        if ((folio || ocean != null) && hDp < minContentHeight) return compact(c, s, kind, w.toFloat(), h.toFloat(), bmp)
        return when (kind) {
            "today" -> today(c, s, w.toFloat(), h.toFloat(), bmp)
            "nownext" -> nowNext(c, s, w.toFloat(), h.toFloat(), bmp)
            "challenge" -> challenge(c, s, w.toFloat(), h.toFloat(), bmp)
            "monthgauge" -> monthGauge(c, s, w.toFloat(), h.toFloat(), bmp)
            "week" -> week(c, s, w.toFloat(), h.toFloat(), bmp)
            "month" -> month(c, s, w.toFloat(), h.toFloat(), bmp)
            "anniversary" -> anniversary(c, s, w.toFloat(), h.toFloat(), bmp)
            "dayprogress" -> dayProgress(c, s, w.toFloat(), h.toFloat(), bmp)
            "quickadd" -> quickAdd(c, s, w.toFloat(), h.toFloat(), bmp)
            "memo" -> memo(c, s, w.toFloat(), h.toFloat(), bmp)
            "project" -> project(c, s, w.toFloat(), h.toFloat(), bmp)
            else -> Painted(bmp)
        }
    }

    // ── 붓 ──────────────────────────────────────────────────────────
    private fun text(sizeDp: Float, color: Int, tf: Typeface = sans, spacingEm: Float = 0f, tabular: Boolean = false): TextPaint =
        TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = dp(sizeDp); this.color = color; typeface = tf; letterSpacing = spacingEm
            if (tabular) fontFeatureSettings = "tnum"
        }
    private fun title() = text(if (folio || ocean != null) 13f else 11.5f, if (ornate && !maple && ocean == null) pal.goldText else pal.ink, orbit, style.titleSpacing)
    private fun sub() = text(10f, pal.muted, if (celestial) sans else orbit, style.titleSpacing * 0.7f, tabular = true)
    private fun kicker() = text(9.5f, pal.goldText, orbit, style.titleSpacing * 1.2f)
    private fun body(color: Int = pal.ink) = text(12.5f, color)
    private fun side(color: Int = pal.muted) = text(11f, color, tabular = true)
    private fun stroke(color: Int, widthDp: Float) = Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color; style = Paint.Style.STROKE; strokeWidth = dp(widthDp) }
    private fun fill(color: Int) = Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color; style = Paint.Style.FILL }

    /** 글자를 세로 가운데에 놓을 때의 baseline */
    private fun baseline(p: Paint, cy: Float): Float { val fm = p.fontMetrics; return cy - (fm.ascent + fm.descent) / 2f }
    private fun ellipsize(s: String, p: TextPaint, maxW: Float): String =
        if (maxW <= 0) "" else TextUtils.ellipsize(s, p, maxW, TextUtils.TruncateAt.END).toString()
    private fun drawRight(c: Canvas, s: String, right: Float, y: Float, p: Paint) { c.drawText(s, right - p.measureText(s), y, p) }
    private fun drawCenter(c: Canvas, s: String, cx: Float, y: Float, p: Paint) { c.drawText(s, cx - p.measureText(s) / 2f, y, p) }

    /** 줄 앞·실선 끝의 표식 — 갈래의 붓이 그린다 (Celestial·Ocean 찬 점·빈 고리, Maple 잎) */
    private fun bullet(c: Canvas, cx: Float, cy: Float, rDp: Float, color: Int, filled: Boolean, strokeDp: Float = 1f) =
        style.bullet(c, cx, cy, rDp, color, filled, strokeDp)

    /** 진행 실선: 바탕선 + 금빛 채움 + 끝 표식 */
    private fun rail(c: Canvas, x0: Float, x1: Float, y: Float, frac: Float, mark: Boolean = true,
                     active: Int = readingAccent, widthDp: Float = if (celestial) 1.45f else 1.2f) {
        val f = frac.coerceIn(0f, 1f)
        if (maple && ornate && x1 > x0) {
            val half = dp(if (style.kind == "monthgauge") 0.65f else 1.55f)
            c.drawRoundRect(RectF(x0, y - half, x1, y + half), half, half, fill(pal.line))
            if (f > 0f) {
                val end = x0 + (x1 - x0) * f
                val lead = when {
                    pal.vintage -> 0xFFBB9150.toInt()
                    pal.dark -> 0xFFD89157.toInt()
                    else -> 0xFFCC853C.toInt()
                }
                val gradient = fill(active).apply {
                    shader = LinearGradient(x0, y, x1, y, intArrayOf(Palette.withAlpha(lead, android.graphics.Color.alpha(active) / 255f), active),
                        null, Shader.TileMode.CLAMP)
                }
                c.drawRoundRect(RectF(x0, y - half, end, y + half), half, half, gradient)
                if (mark) bullet(c, end, y, 3.5f, active, true)
            }
            return
        }
        c.drawLine(x0, y, x1, y, stroke(pal.line, 1f))
        if (f <= 0f) return
        val xe = x0 + (x1 - x0) * f
        c.drawLine(x0, y, xe, y, stroke(active, widthDp))
        if (mark) bullet(c, xe, y, 3.5f, active, true)
    }

    /** 바탕 — 갈래의 붓이 그린다 */
    private fun frame(c: Canvas, w: Float, h: Float) = style.frame(c, w, h, pal,
        if (presentationStyle == "simple") max(94, alphaPct) else alphaPct)

    /**
     * 머리글 양 끝의 날짜 넘김 화살. 누르는 자리는 그림이 아니라 겹칸(ov_prev·ov_next)이고,
     * 여기서는 그 자리에 보이는 것만 그린다 — 치수는 widget_canvas.xml 과 같아야 한다.
     */
    private fun dayArrows(c: Canvas, w: Float) {
        if (!showArrows) return
        val cy = dp(PAD_T) + dp(9f)
        val color = if (steps == 0 && !folio) Palette.withAlpha(pal.muted, 0.8f) else readingAccent
        val paired = ocean != null && w >= dp(174f)
        val previousX = if (paired) w - dp(66f) else dp(PAD_X) - dp(2f)
        val nextX = if (paired) w - dp(22f) else w - dp(PAD_X) + dp(2f)
        style.dayArrow(c, previousX, cy, ARROW_W.toFloat(), color, false)
        style.dayArrow(c, nextX, cy, ARROW_W.toFloat(), color, true)
    }

    /**
     * 머리글: 제목(금, Orbit) + 오른쪽 보조 글 + 밑줄. 내용 시작 y 를 돌려준다.
     * inset 은 양 끝에서 들이는 폭 — 날짜 넘김 화살이 있는 위젯에서 글이 화살 위로 겹치지 않게 한다.
     */
    private fun header(c: Canvas, w: Float, titleText: String, subText: String? = null, subAccent: String? = null, divider: Boolean = true, inset: Float = 0f): Float {
        val top = dp(PAD_T)
        val cy = top + dp(9f)

        val edge = if (!folio || showArrows) inset else 0f
        val paired = ocean != null && showArrows && w >= dp(174f)
        val leftInset = if (paired) 0f else edge
        val rightInset = if (paired) dp(78f) else edge
        val x0 = dp(PAD_X) + leftInset
        val tp = title()
        val titleShown = ellipsize(titleText, tp, w - dp(2 * PAD_X) - leftInset - rightInset)
        c.drawText(titleShown, x0, baseline(tp, cy), tp)
        if (subText != null || ((folio || ocean != null) && subAccent != null)) {
            // 좁은 위젯에서는 제목과 겹치지 않게 — 날짜를 버리고 숫자만, 그것도 안 들어가면 아무것도
            val sp = sub()
            val ap = sub().apply { color = pal.goldText }
            val avail = w - dp(2 * PAD_X) - leftInset - rightInset - tp.measureText(titleShown) - dp(8f)
            val accentW = if (subAccent != null) ap.measureText(subAccent) else 0f
            val showText = subText != null && sp.measureText(subText) + accentW <= avail
            val showAccent = subAccent != null && accentW <= avail
            var right = w - dp(PAD_X) - rightInset
            if (showAccent) {
                drawRight(c, subAccent!!, right, baseline(ap, cy), ap)
                right -= accentW
            }
            if (showText) drawRight(c, subText.orEmpty(), right, baseline(sp, cy), sp)
        }
        if (divider && ocean == null) {
            val y = top + dp(HDR_H) - dp(4f)
            c.drawLine(dp(PAD_X), y, w - dp(PAD_X), y, stroke(pal.line, 1f))
            if (celestial) c.drawLine(dp(PAD_X), y, dp(PAD_X + 13), y, stroke(Palette.withAlpha(readingAccent, 0.65f), 1f))
        }
        return top + dp(HDR_H)
    }

    private fun emptyState(c: Canvas, h: Float) {
        val tp = title()
        c.drawText("CRONOS", dp(PAD_X), baseline(tp, dp(PAD_T) + dp(9f)), tp)
        val bp = body(pal.muted)
        c.drawText("—", dp(PAD_X), baseline(bp, h / 2f), bp)
    }

    private fun compact(c: Canvas, s: Snapshot, kind: String, w: Float, h: Float, bmp: Bitmap): Painted {
        val date = Snapshot.dayKey(periodDate(kind), s.timeZone)
        val tasks = s.todos.filter { it.spans(date) }
        val urgent = tasks.firstOrNull { !it.doneOn(date) } ?: tasks.firstOrNull()
        val label = when (kind) {
            "today" -> if (steps == 0) s.label("today") else s.formatDate(shifted, zone = s.timeZone)
            "week" -> s.label("thisWeek")
            "nownext" -> s.label("now") + " · " + s.label("next")
            "dayprogress" -> s.label("dayProgress")
            "month", "monthgauge" -> s.formatDate(periodDate(kind), "monthFmt", "MMM")
            else -> s.label(kind)
        }
        val detail = when (kind) {
            "today" -> urgent?.title ?: s.label("noDayTodos")
            "nownext" -> s.todos.filter { !it.allDay && it.end > now && !it.doneOn(s.todayKey(max(now, it.start))) }
                .minByOrNull { it.start }?.title ?: s.label("nothingNext")
            "week", "month", "monthgauge" -> s.formatDate(periodDate(kind))
            "memo" -> s.memo.takeIf { s.date == s.todayKey(now) && it.isNotBlank() }?.lineSequence()?.firstOrNull() ?: s.label("noMemo")
            "challenge" -> s.challenges.firstOrNull()?.title ?: s.label("noChallenges")
            "project" -> s.projects.firstOrNull()?.title ?: s.label("noProjects")
            "anniversary" -> s.anniversaries.minByOrNull { it.daysUntilNext(now) }?.title ?: s.label("noAnniversaries")
            "dayprogress" -> "${tasks.count { it.doneOn(date) }} / ${tasks.size}"
            else -> ""
        }
        val tp = title()
        val bp = text(11f, pal.muted)
        val left = dp(PAD_X)
        val width = w - 2 * left
        if (ocean != null && showArrows && w < dp(174f) && h < dp(58f)) {
            val inset = dp(PAD_X) + dp(ARROW_INSET)
            val compactText = ellipsize(if (kind == "today") detail else label, tp, w - 2 * inset)
            drawCenter(c, compactText, w / 2f, baseline(tp, dp(PAD_T + 9)), tp)
            dayArrows(c, w)
        } else if (showArrows) {
            header(c, w, label, inset = dp(ARROW_INSET))
            dayArrows(c, w)
            if (h >= dp(58f)) c.drawText(ellipsize(detail, bp, width), left, baseline(bp, dp(50f)), bp)
        } else {
            c.drawText(ellipsize(label, tp, width), left, baseline(tp, h / 2f - dp(7f)), tp)
            c.drawText(ellipsize(detail, bp, width), left, baseline(bp, h / 2f + dp(8f)), bp)
        }
        return Painted(bmp, dateNavigation = showArrows)
    }

    private fun periodDate(kind: String): Long = if (kind == "month") Calendar.getInstance().apply {
        timeInMillis = now
        add(Calendar.MONTH, steps)
    }.timeInMillis else shifted

    // Ocean's date plate grows only when there is space for the title and a full touch row.
    private fun oceanDate(c: Canvas, s: Snapshot, at: Long, w: Float, y: Float, monthOnly: Boolean): Int {
        val calendar = Calendar.getInstance(s.timeZone).apply { timeInMillis = at }
        val month = calendar.getDisplayName(Calendar.MONTH, Calendar.LONG, java.util.Locale.ENGLISH).orEmpty()
        val caption = if (monthOnly) calendar.get(Calendar.YEAR).toString()
            else calendar.getDisplayName(Calendar.DAY_OF_WEEK, Calendar.LONG, s.locale).orEmpty()
        val px = dp(PAD_X)
        val hero = text(24f, pal.ink, style.numeral)
        val dayPaint = text(20f, pal.ink, sansMedium, tabular = true)
        val day = if (monthOnly) "" else calendar.get(Calendar.DAY_OF_MONTH).toString()
        val stamp = ellipsize(month, hero, w - 2 * px - dayPaint.measureText(day) - dp(6f))
        val lineY = y + dp(12f)
        c.drawText(stamp, px, baseline(hero, lineY), hero)
        val dayX = px + hero.measureText(stamp) + dp(5f)
        c.drawText(day, dayX, baseline(dayPaint, lineY), dayPaint)
        val edge = dayX + dayPaint.measureText(day) + dp(4f)
        val small = sub()
        c.drawText(ellipsize(caption, small, w - px - edge), edge, baseline(small, lineY + dp(3f)), small)
        return 28
    }

    private fun completionLabel(s: Snapshot) = if (s.locale.language == "ko") "완료" else "done"

    private fun maxRows(h: Float, footDp: Int): Int =
        floor(((h - dp(PAD_T) - dp(HDR_H) - dp(footDp) - dp(PAD_B)) / dp(ROW_H)).toDouble()).toInt().coerceIn(0, MAX_ROWS)

    // ── I. 오늘 할 일 ─────────────────────────────────────────────
    private fun today(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        val key = Snapshot.dayKey(shifted, s.timeZone)
        val day = Calendar.getInstance(s.timeZone).apply {
            timeInMillis = shifted
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val start = day.timeInMillis
        day.add(Calendar.DAY_OF_MONTH, 1)
        val end = day.timeInMillis
        val rows = s.todos.filter { it.start < end && it.last >= start }
            .sortedWith(compareBy({ it.doneOn(key) }, { !it.allDay }, { it.start }))
        val done = rows.count { it.doneOn(key) }
        val total = rows.size
        val dateText = s.formatDate(shifted, zone = s.timeZone)
        val titleText = if (steps == 0) s.label("today") else dateText
        // 옮겨 본 날이면 제목이 이미 날짜다 — 오른쪽에 또 적지 않는다
        val dateSub = if (steps == 0) "$dateText  " else null
        val largeDate = ocean != null && h >= dp(146f) && w >= dp(174f)
        var y0 = header(c, w, if (largeDate && steps != 0) s.label("events") else titleText,
            if (largeDate) null else dateSub, if (!largeDate && total > 0) "$done/$total" else null, inset = dp(ARROW_INSET))
        val inset = if (largeDate) oceanDate(c, s, shifted, w, y0 - dp(4f), false) else 0
        y0 += dp(inset)
        dayArrows(c, w)

        val n = min(rows.size, maxRows(h, 20 + inset))
        val links = ArrayList<String?>()
        if (rows.isEmpty()) {
            val bp = body(pal.muted)
            val empty = if (steps == 0) s.label("noTodayTodos") else s.label("noDayTodos")
            c.drawText(ellipsize(empty, bp, w - dp(2 * PAD_X)), dp(PAD_X), baseline(bp, y0 + dp(14f)), bp)
        }
        for (i in 0 until n) {
            val t = rows[i]
            val completed = t.doneOn(key)
            val cy = y0 + dp(ROW_H) * i + dp(ROW_H) / 2f
            oceanRow(c, w, cy - dp(ROW_H) / 2f)
            if (maple) ledgerRule(c, dp(PAD_X), w - dp(PAD_X), cy + dp(12f))
            if (ocean != null) ocean.taskCheck(c, dp(PAD_X + 4), cy, completed, pal)
            else bullet(c, dp(PAD_X) + dp(4f), cy, if (maple) 4.6f else 3.5f, if (maple) readingAccent else t.color, completed)
            val sp = side(if (completed) Palette.withAlpha(pal.muted, 0.7f) else pal.muted)
            val time = if (t.allDay) s.label("allDay") else t.timeRange(s.timeZone)
            val timeWidth = (w - dp(2 * PAD_X)) * 0.42f
            val sideText = if (folio && sp.measureText(time) > timeWidth) {
                ellipsize(time.substringBefore("–"), sp, timeWidth)
            } else time
            val sideW = sp.measureText(sideText)
            drawRight(c, sideText, w - dp(PAD_X), baseline(sp, cy), sp)
            val bp = body(if (completed) pal.muted else pal.ink)
            val x = dp(PAD_X) + dp(16f)
            val maxW = w - dp(PAD_X) - sideW - dp(8f) - x
            val txt = ellipsize(t.title, bp, maxW)
            c.drawText(txt, x, baseline(bp, cy), bp)
            if (completed) c.drawLine(x, cy, x + bp.measureText(txt), cy, stroke(Palette.withAlpha(pal.gold, 0.8f), 1f))
            links += "cronos://todo/${t.id}?date=$key"
        }
        // 바닥: 진행 실선 + 남은/끝낸
        val ry = h - dp(PAD_B) - dp(12f)
        if (ocean != null) {
            val end = min(w * .33f, dp(66f))
            rail(c, dp(PAD_X), end, ry + dp(4f), if (total > 0) done.toFloat()/total else 0f, mark = false, widthDp = 2f)
            val caption = sub()
            c.drawText(ellipsize("$done / $total " + completionLabel(s),caption,w-end-dp(22f)),end+dp(7f),baseline(caption,ry+dp(4f)),caption)
            return Painted(bmp, rowLinks=links, overlay=Overlay.ROWS, dateNavigation=showArrows, topInsetDp=inset)
        }
        rail(c, dp(PAD_X), w - dp(PAD_X), ry, if (total > 0) done.toFloat() / total else 0f, mark = total > 0)
        val fp = text(if (folio) 10f else 9f, pal.muted, orbit, if (folio) 0f else 0.1f, tabular = true)
        val fy = h - dp(PAD_B) + dp(1f)
        c.drawText("${s.label("left")} ${total - done}", dp(PAD_X), fy, fp)
        val doneText = " ${s.label("done")} $done"
        drawRight(c, doneText, w - dp(PAD_X), fy, fp)
        style.glyph(c, w - dp(PAD_X) - fp.measureText(doneText) - dp(9f), fy - dp(3f), 9f, pal.gold)
        return Painted(bmp, rowLinks = links, overlay = Overlay.ROWS, dateNavigation = showArrows)
    }

    // ── II. 지금 · 다음 ───────────────────────────────────────────
    private fun ledgerRule(c: Canvas, left: Float, right: Float, y: Float, alpha: Float = 0.18f) {
        c.drawLine(left, y, right, y, stroke(Palette.withAlpha(readingAccent, alpha), 0.7f))
    }

    private fun oceanRow(c: Canvas, w: Float, top: Float) {
        ocean?.glass(c, RectF(dp(7f), top + dp(1f), w - dp(7f), top + dp(ROW_H - 1)), pal, 7f)
    }

    private fun nowNext(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        val timed = s.todos.filter { !it.allDay && !it.doneOn(s.todayKey(max(now, it.start))) }
        val current = timed.filter { it.start <= now && now < it.end }.minByOrNull { it.end }
        val next = timed.filter { it.start > now }.minByOrNull { it.start }
        val x0 = dp(PAD_X); val x1 = w - dp(PAD_X)
        if (ocean != null && w >= dp(170f) && h >= dp(87f)) {
            val clock = { t: Long -> s.formatDate(t, "timeFmt", "HH:mm", s.timeZone) }
            header(c, w, s.label("now") + " · " + s.label("next"), clock(now))
            val middle = w / 2f
            val top = dp(36f)
            c.drawLine(middle, top, middle, h-dp(12f), stroke(pal.line,.8f))
            fun entry(left: Float, right: Float, label: String, todo: Snapshot.Todo?, empty: String) {
                val note = sub()
                val time = text(24f, pal.ink, style.numeral)
                val dayLabel = if (todo != null && Snapshot.dayKey(todo.start, s.timeZone) != Snapshot.dayKey(now, s.timeZone))
                    "$label · " + s.formatDate(todo.start, "shortDate", "M/d", s.timeZone) else label
                c.drawText(ellipsize(dayLabel,note,right-left), left, baseline(note,top+dp(4f)),note)
                c.drawText(if (todo == null) "—" else clock(todo.start),left,baseline(time,top+dp(23f)),time)
                val body = text(12f, pal.ink)
                val labelY = min(h-dp(10f),top+dp(46f))
                c.drawText(ellipsize(todo?.title ?: empty,body,right-left),left,baseline(body,labelY),body)
            }
            entry(x0, middle-dp(7f), s.label("now"), current, s.label("nothingNow"))
            entry(middle+dp(9f), x1, s.label("next"), next, s.label("nothingNext"))
            return Painted(bmp)
        }
        if (maple && w >= dp(188f) && h >= dp(105f)) {
            val divider = w * 0.54f
            val bottom = h - dp(PAD_B)
            c.drawLine(divider, dp(PAD_T), divider, bottom, stroke(Palette.withAlpha(readingAccent, 0.3f), 0.7f))
            fun entry(left: Float, right: Float, label: String, todo: Snapshot.Todo?, empty: String, isNow: Boolean) {
                if (ornate) {
                    val panel = RectF(left - dp(3f), dp(11f), right + dp(3f), bottom + dp(3f))
                    c.drawRect(panel, stroke(Palette.withAlpha(readingAccent, 0.24f), 0.7f))
                }
                val kp = kicker()
                c.drawText(label, left, baseline(kp, dp(20f)), kp)
                ledgerRule(c, left, right, dp(31f), 0.40f)
                val tp = text(12.5f, if (todo == null) pal.muted else pal.ink, sansMedium)
                val name = todo?.title ?: empty
                val layout = StaticLayout.Builder.obtain(name, 0, name.length, tp, (right - left).toInt())
                    .setIncludePad(false).setEllipsize(TextUtils.TruncateAt.END).setMaxLines(2).build()
                c.save()
                c.translate(left, dp(38f))
                layout.draw(c)
                c.restore()
                if (todo != null) {
                    val sp = text(9.5f, pal.muted, tabular = true)
                    val time = if (isNow) todo.timeRange(s.timeZone) else {
                        val period = untilText(s, todo.start)
                        "$period · ${s.formatDate(todo.start, "timeFmt", "HH:mm", s.timeZone)}"
                    }
                    val timeY = max(dp(39f) + layout.height + dp(6f), bottom - dp(22f))
                    c.drawText(ellipsize(time, sp, right - left), left, baseline(sp, timeY), sp)
                    if (isNow) {
                        val progress = (now - todo.start).toFloat() / (todo.end - todo.start).coerceAtLeast(1L)
                        if (timeY + dp(16f) <= bottom) {
                            val elapsed = ((now - todo.start) / 60000L).toInt()
                            val remaining = ((todo.end - now + 59999L) / 60000L).toInt()
                            val detail = s.fmt("elapsedMin", "n" to elapsed) + " · " + s.fmt("leftMin", "n" to remaining)
                            c.drawText(ellipsize(detail, sp, right - left), left, baseline(sp, timeY + dp(13f)), sp)
                        }
                        rail(c, left, right, bottom - dp(0.5f), progress, mark = false)
                    }
                }
            }
            entry(x0, divider - dp(9f), s.label("now"), current, s.label("nothingNow"), true)
            entry(divider + dp(9f), x1, s.label("next"), next, s.label("nothingNext"), false)
            return Painted(bmp)
        }
        if (folio && h < dp(105f)) return compact(c, s, "nownext", w, h, bmp)
        var y = dp(PAD_T) + dp(6f)

        val kp = kicker()
        val bigP = text(15f, pal.ink, sansMedium)
        if (current != null) {
            c.drawText("${s.label("now")} · ${current.timeRange()}", x0, baseline(kp, y), kp)
            y += dp(17f)
            c.drawText(ellipsize(current.title, bigP, x1 - x0), x0, baseline(bigP, y), bigP)
            y += dp(15f)
            val frac = ((now - current.start).toFloat() / (current.end - current.start).coerceAtLeast(1)).coerceIn(0f, 1f)
            rail(c, x0, x1, y, frac)
            y += dp(11f)
            val mp = text(11f, pal.muted, tabular = true)
            val elapsed = ((now - current.start) / 60000L).toInt()
            val left = ((current.end - now + 59999L) / 60000L).toInt()
            c.drawText(s.fmt("elapsedMin", "n" to elapsed), x0, baseline(mp, y), mp)
            val lp = text(11f, pal.goldText, sansMedium, tabular = true)
            drawRight(c, s.fmt("leftMin", "n" to left), x1, baseline(lp, y), lp)
            y += dp(11f)
        } else {
            c.drawText(s.label("now"), x0, baseline(kp, y), kp)
            y += dp(17f)
            val ep = text(15f, pal.muted)
            c.drawText(ellipsize(s.label("nothingNow"), ep, x1 - x0), x0, baseline(ep, y), ep)
            y += dp(15f)
            c.drawLine(x0, y, x1, y, stroke(pal.line, 1f))
            y += dp(22f)
        }
        // "다음"은 상세 정보와 분리해 한 줄에 표시한다.
        if (celestial && current == null) y -= dp(9f)
        if (!celestial || current != null) {
            c.drawLine(x0, y, x1, y, stroke(pal.line, 1f).apply { pathEffect = DashPathEffect(floatArrayOf(dp(3f), dp(3f)), 0f) })
        }
        val cy = y + dp(14f)
        if (next != null) {
            bullet(c, x0 + dp(4f), cy, 3.5f, next.color, false)
            val when_ = untilText(s, next.start)
            val sp = side()
            val sideText = "$when_ · ${Snapshot.hhmm(next.start)}"
            drawRight(c, sideText, x1, baseline(sp, cy), sp)
            c.drawText(s.label("next"), x0 + dp(16f), baseline(kp, cy), kp)
            val kx = x0 + dp(16f) + kp.measureText(s.label("next")) + dp(6f)
            val bp = body()
            c.drawText(ellipsize(next.title, bp, x1 - sp.measureText(sideText) - dp(8f) - kx), kx, baseline(bp, cy), bp)
        } else {
            bullet(c, x0 + dp(4f), cy, 3.5f, pal.muted, false)
            c.drawText(s.label("next"), x0 + dp(16f), baseline(kp, cy), kp)
            val sp = side()
            drawRight(c, s.label("nothingNext"), x1, baseline(sp, cy), sp)
        }
        return Painted(bmp)
    }

    /** "32분 뒤" / "1시간 53분 뒤" / "내일" */
    private fun untilText(s: Snapshot, at: Long): String {
        val mins = ((at - now) / 60000L).toInt()
        val todayKey = s.todayKey(now)
        return when {
            Snapshot.dayKey(at) != todayKey -> if (Snapshot.dayKey(at) == Snapshot.dayKey(now + Snapshot.DAY_MS)) s.label("tomorrow") else s.formatDate(at)
            mins < 60 -> s.fmt("inMin", "n" to max(mins, 0))
            else -> s.fmt("inHourMin", "h" to mins / 60, "m" to mins % 60)
        }
    }

    // ── III. 챌린지 ───────────────────────────────────────────────
    private fun challenge(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        val items = s.challenges
        val currentDate = s.date == s.todayKey(now)
        val leftToday = items.count { !currentDate || !it.doneToday }
        val y0 = header(c, w, s.label("challenge"), s.label("todayLeft") + " ", if (items.isNotEmpty()) "$leftToday" else null)
        val n = min(items.size, maxRows(h, 0))
        if (items.isEmpty()) {
            val bp = body(pal.muted)
            c.drawText(ellipsize(s.label("noChallenges"), bp, w - dp(2 * PAD_X)), dp(PAD_X), baseline(bp, y0 + dp(14f)), bp)
        }
        val links = ArrayList<String?>()
        for (i in 0 until n) {
            val ch = items[i]
            val top = y0 + dp(ROW_H) * i
            oceanRow(c, w, top)
            val cy = top + dp(10f)
            val cntP = side()
            val accent = text(11f, pal.goldText, sansMedium, tabular = true)
            val countText = "${ch.count}"
            val restText = if (ch.target != null) "/${ch.target}" else ""
            var right = w - dp(PAD_X)
            if (restText.isNotEmpty()) { drawRight(c, restText, right, baseline(cntP, cy), cntP); right -= cntP.measureText(restText) }
            drawRight(c, countText, right, baseline(accent, cy), accent)
            right -= accent.measureText(countText)
            val bp = body()
            val complete = currentDate && ch.doneToday
            val left = dp(PAD_X + if (folio) 19 else 0)
            val starW = if (!folio && complete) dp(14f) else 0f
            val txt = ellipsize(ch.title, bp, right - dp(8f) - left - starW)
            c.drawText(txt, left, baseline(bp, cy), bp)
            val markX = dp(PAD_X + 6)
            if (maple) {
                bullet(c, markX, cy, 5.6f, readingAccent, complete)
            } else if (celestial) {
                val r = dp(5.6f)
                c.drawCircle(markX, cy, r, stroke(Palette.withAlpha(readingAccent, if (complete) 0.85f else 0.6f), 0.8f))
                if (complete) {
                    c.drawPath(Sky.star4(markX, cy, r * 0.64f), fill(readingAccent))
                    if (ornate) c.drawCircle(markX, cy, r + dp(2f), stroke(Palette.withAlpha(readingAccent, 0.45f), 0.7f))
                }
            } else if (ocean != null && complete) ocean.taskCheck(c, right-dp(5f), cy, true, pal)
            else if (complete) style.glyph(c, dp(PAD_X) + bp.measureText(txt) + dp(4f), cy, 10f, pal.gold)
            // 진행선
            val by = top + dp(ROW_H) - dp(4f)
            val frac = if (ch.target != null && ch.target > 0) (ch.count.toFloat() / ch.target).coerceIn(0f, 1f) else 1f
            val active = if (ch.target != null) readingAccent else Palette.withAlpha(readingAccent, 0.35f)
            rail(c, left, w - dp(PAD_X), by, frac, mark = false, active = active, widthDp = if (folio) 1.45f else 2f)
            links += "cronos://challenge"
        }
        if (ocean != null && currentDate && items.isNotEmpty() && y0 + dp(ROW_H * n + 19) < h) {
            val small = sub()
            c.drawText(completionLabel(s) + " " + (items.size-leftToday), dp(PAD_X), baseline(small,y0+dp(ROW_H*n+12)),small)
        }
        return Painted(bmp, rowLinks = links, overlay = Overlay.ROWS)
    }

    // ── IV. 월 게이지 ─────────────────────────────────────────────
    private fun monthGauge(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        val cal = Calendar.getInstance().apply { timeInMillis = now }
        val days = cal.getActualMaximum(Calendar.DAY_OF_MONTH)
        val today = cal.get(Calendar.DAY_OF_MONTH)
        val monthIdx = cal.get(Calendar.MONTH)
        val monthTodos = s.todos.filter { it.start <= monthEnd(cal) && it.last >= monthStart(cal) }
        val done = monthTodos.count { it.done }
        val left = monthTodos.count { !it.done && it.last >= Snapshot.startOfDay(now) }
        val summary = s.fmt("gaugeSummary", "month" to s.formatDate(now, "monthFmt", "MMM"), "left" to left, "done" to done)
        if (maple || ocean != null) {
            val x = dp(PAD_X)
            val right = w - x
            if (ocean != null) header(c,w,if (s.locale.language == "ko") "월 진행" else "Month progress",s.formatDate(now,zone=s.timeZone))
            else header(c, w, s.formatDate(now, "monthFmt", "MMM"), subAccent = "$today / $days")
            val y = dp(40f) + (h - dp(70f)) * 0.5f
            rail(c, x, right, y, (today - 1f) / (days - 1), mark = false)
            for (day in 1..days) {
                if (right - x < dp(140f) && day % 5 != 0 && day != 1 && day != days) continue
                val tickX = x + (right - x) * (day - 1) / (days - 1)
                val tickH = if (day == today) 13f else if (day % 5 == 0 || day == 1 || day == days) 9f else 4f
                c.drawLine(tickX, y, tickX, y - dp(tickH), stroke(Palette.withAlpha(readingAccent, if (day <= today) 0.86f else 0.35f), 0.85f))
            }
            if (h >= dp(90f)) {
                val sp = text(9f, pal.muted, tabular = true)
                c.drawText("1", x, baseline(sp, y + dp(10f)), sp)
                drawRight(c, "$days", right, baseline(sp, y + dp(10f)), sp)
            }
            val bp = text(11f, pal.ink, tabular = true)
            val status = "${s.label("left")} $left · ${s.label("done")} $done"
            c.drawText(ellipsize(status, bp, right - x), x, baseline(bp, h - dp(14f)), bp)
            return Painted(bmp)
        }
        if (celestial && h < dp(100f)) return compact(c, s, "monthgauge", w, h, bmp)
        val footH = dp(14f)
        val cx = w / 2f
        val cy = h - dp(PAD_B) - footH - dp(4f)
        val R = min(w / 2f - dp(PAD_X) - dp(4f), cy - dp(PAD_T) - dp(2f))
        // 바탕 반원 — 갈래의 붓 (Celestial 은 금빛 호 둘, Maple 은 놋쇠판). 눈금 색을 돌려준다
        val tick = style.gaugeBase(c, cx, cy, R, pal)
        // 눈금 — 하루에 하나, 5일마다 길게. 지난 날은 진하게
        for (d in 0..days) {
            val a = PI - PI * d / days
            val long = d % 5 == 0
            val r1 = R - dp(if (long) 12f else 7f); val rr = R - dp(1.5f)
            val op = if (d <= today) (if (long) 0.9f else 0.6f) else (if (long) 0.45f else 0.25f)
            c.drawLine(cx + (cos(a) * r1).toFloat(), cy - (sin(a) * r1).toFloat(), cx + (cos(a) * rr).toFloat(), cy - (sin(a) * rr).toFloat(),
                stroke(Palette.withAlpha(tick, op), if (long) 1.2f else 0.8f))
        }
        // 바늘
        val a = PI - PI * today / days
        val nr = R - dp(18f)
        val nx = cx + (cos(a) * nr).toFloat(); val ny = cy - (sin(a) * nr).toFloat()
        c.drawLine(cx, cy, nx, ny, stroke(readingAccent, 1.2f))
        bullet(c, nx, ny, 4f, readingAccent, false, 1.2f)
        bullet(c, cx, cy, 4f, readingAccent, true)
        val ep = text(8f, pal.muted, style.numeral, 0f, tabular = true)
        c.drawText("1", cx - R - dp(2f), cy + dp(3f), ep)
        drawRight(c, "$days", cx + R + dp(3f), cy + dp(3f), ep)
        // 바닥 글: 로마 숫자 달 · 요약 · 오늘
        val fp = text(9.5f, pal.muted, orbit, 0.18f, tabular = true)
        val fy = h - dp(PAD_B) + dp(1f)
        c.drawText(ROMAN[monthIdx], dp(PAD_X), fy, fp)
        drawRight(c, "$today", w - dp(PAD_X), fy, fp)
        val mid = text(9.5f, pal.goldText, orbit, if (celestial) 0f else 0.18f, tabular = true)
        val shown = ellipsize(summary, mid, w - dp(2 * PAD_X) - dp(60f))
        drawCenter(c, shown, cx, fy, mid)
        val half = mid.measureText(shown) / 2f
        if (shown.isNotEmpty() && (!celestial || ornate)) {
            style.glyph(c, cx - half - dp(13f), fy - dp(3f), 8f, pal.gold)
            style.glyph(c, cx + half + dp(5f), fy - dp(3f), 8f, pal.gold)
        }
        return Painted(bmp)
    }
    private fun monthStart(cal: Calendar): Long = (cal.clone() as Calendar).apply { set(Calendar.DAY_OF_MONTH, 1); set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis
    private fun monthEnd(cal: Calendar): Long = (cal.clone() as Calendar).apply { set(Calendar.DAY_OF_MONTH, getActualMaximum(Calendar.DAY_OF_MONTH)); set(Calendar.HOUR_OF_DAY, 23); set(Calendar.MINUTE, 59); set(Calendar.SECOND, 59); set(Calendar.MILLISECOND, 999) }.timeInMillis

    // ── V. 주간 띠 ────────────────────────────────────────────────
    private fun week(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        val start = Calendar.getInstance().apply {
            timeInMillis = Snapshot.startOfDay(shifted)
            add(Calendar.DAY_OF_YEAR, -(get(Calendar.DAY_OF_WEEK) - Calendar.SUNDAY))
        }
        val dayKeys = (0 until 7).map { i -> Snapshot.dayKey(start.timeInMillis + i * Snapshot.DAY_MS) }
        val perDay = dayKeys.map { k -> s.todos.filter { it.spans(k) } }
        val total = s.todos.count { t -> dayKeys.any { t.spans(it) } }
        val monthOrRange = if (folio && ornate && w >= dp(210f)) {
            val first = s.formatDate(start.timeInMillis, "weekRangeFmt", "M/d")
            val last = s.formatDate(start.timeInMillis + 6 * Snapshot.DAY_MS, "weekRangeFmt", "M/d")
            "$first–$last"
        } else s.formatDate(shifted, "monthFmt", "MMM")
        val y0 = header(c, w, s.label("thisWeek"), "$monthOrRange · ${s.label("events")} ", "$total", inset = dp(ARROW_INSET))
        dayArrows(c, w)
        val cellW = (w - dp(2 * PAD_X)) / 7f
        val top = y0; val bottom = h - dp(PAD_B)
        val todayKey = s.todayKey(now)
        val names = text(8.5f, pal.muted, orbit, if (folio) 0f else 0.1f)
        val dayNames = SHORT_DAYS(s)
        val links = ArrayList<String?>()
        for (i in 0 until 7) {
            val x = dp(PAD_X) + cellW * i; val cx = x + cellW / 2f
            if ((maple || (celestial && ornate)) && i > 0) c.drawLine(x, top + dp(3f), x, bottom,
                stroke(Palette.withAlpha(readingAccent, 0.22f), 0.65f))
            val isToday = dayKeys[i] == todayKey
            if (isToday && ocean != null) {
                val cell = RectF(cx-cellW*.46f,top,cx+cellW*.46f,bottom)
                val r = min(cell.width()*.5f,dp(14f))
                ocean.glass(c,cell,pal,r/density)
                c.drawRoundRect(cell,r,r,stroke(Palette.withAlpha(pal.goldText,.70f),.85f))
            }
            if (isToday && ornate && celestial) {
                val cell = RectF(x + dp(1f), top + dp(3f), x + cellW - dp(1f), bottom)
                c.drawRect(cell, fill(Palette.withAlpha(readingAccent, 0.05f)))
                c.drawRect(cell, stroke(Palette.withAlpha(readingAccent, 0.42f), 0.65f))
                c.drawCircle(cell.left, cell.top, dp(1f), fill(readingAccent))
                c.drawCircle(cell.right, cell.bottom, dp(1f), fill(readingAccent))
            }
            val weekend = i == 0 || i == 6
            drawCenter(c, dayNames[i], cx, baseline(names, top + dp(8f)), names)
            val numberSize = when {
                cellW >= dp(16f) -> 13f
                ocean != null -> 9f
                folio -> 10f
                else -> 13f
            }
            val np = text(numberSize, if (isToday) pal.goldText else if (weekend && ocean == null) pal.weekend else pal.ink,
                if (folio && isToday) style.numeral else sans, tabular = true)
            val ny = top + dp(8f) + (bottom - dp(12f) - top - dp(8f)) / 2f
            val cal = Calendar.getInstance().apply { timeInMillis = start.timeInMillis + i * Snapshot.DAY_MS }
            if (isToday && !maple && ocean == null) style.todayMark(c, cx, ny, if (folio || ocean != null) min(11f, cellW / (2f * density) - 0.5f) else 11f, pal)
            drawCenter(c, "${cal.get(Calendar.DAY_OF_MONTH)}", cx, baseline(np, ny), np)
            // 점: 일정 하나에 하나, 셋 넘으면 +N
            val items = perDay[i]
            val dots = min(items.size, if (maple || (celestial && cellW < dp(26f))) 0 else 3)
            val extra = items.size - dots
            val ep = text(8f, pal.muted, tabular = true)
            val dotW = dp(7f) * dots + (if (extra > 0) ep.measureText("+$extra") + dp(2f) else 0f)
            var dx = cx - dotW / 2f + dp(3f)
            val dy = bottom - dp(6f)
            if (maple && isToday) {
                val count = if (items.isEmpty()) "" else items.size.toString()
                val leafWidth = dp(7f)
                val countWidth = ep.measureText(count)
                val groupWidth = leafWidth + if (count.isEmpty()) 0f else dp(3f) + countWidth
                if (groupWidth + dp(2f) <= cellW) {
                    val left = cx - groupWidth / 2f
                    style.glyph(c, left, dy, 7f, readingAccent)
                    if (count.isNotEmpty()) c.drawText(count, left + leafWidth + dp(3f), baseline(ep, dy), ep)
                } else {
                    val markY = ny + dp(7.5f)
                    val mark = stroke(readingAccent, 0.8f)
                    c.drawLine(cx - dp(2.5f), markY, cx + dp(2.5f), markY, mark)
                    drawCenter(c, count, cx, baseline(ep, dy), ep)
                }
                links += "cronos://day/${dayKeys[i]}"
                continue
            }
            for (j in 0 until dots) { bullet(c, dx, dy, if (ocean == null) 2.2f else 1.7f, if (ocean == null) items[j].color else pal.goldText, true); dx += dp(7f) }
            if (extra > 0) {
                val count = if (dots == 0) items.size.toString() else "+$extra"
                if (dots == 0) drawCenter(c, count, cx, baseline(ep, dy), ep)
                else if (!celestial || dx + ep.measureText(count) < x + cellW) c.drawText(count, dx - dp(1f), baseline(ep, dy), ep)
            }
            links += "cronos://day/${dayKeys[i]}"
        }
        return Painted(bmp, cellLinks = links, overlay = Overlay.WEEK, dateNavigation = showArrows)
    }
    private fun SHORT_DAYS(s: Snapshot): List<String> {
        val cal = Calendar.getInstance().apply { set(Calendar.DAY_OF_WEEK, Calendar.SUNDAY) }
        val fmt = java.text.SimpleDateFormat("EEEEE", s.locale)
        return (0 until 7).map { i -> (cal.clone() as Calendar).apply { add(Calendar.DAY_OF_YEAR, i) }.let { fmt.format(it.time) } }
    }

    // ── VI. 월간 달력 ─────────────────────────────────────────────
    private fun month(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        // 월간은 한 칸이 한 달이다 (30일을 더하면 달이 건너뛴다)
        val cal = Calendar.getInstance().apply { timeInMillis = now; add(Calendar.MONTH, steps) }
        val days = cal.getActualMaximum(Calendar.DAY_OF_MONTH)
        val first = (cal.clone() as Calendar).apply { set(Calendar.DAY_OF_MONTH, 1) }
        val firstDow = first.get(Calendar.DAY_OF_WEEK) - Calendar.SUNDAY // 0..6
        val year = cal.get(Calendar.YEAR)
        val ms = monthStart(cal); val me = monthEnd(cal)
        val monthTodos = s.todos.filter { it.start <= me && it.last >= ms }
        val largeDate = ocean != null && h >= dp(205f) && w >= dp(174f)
        var y0 = header(c, w, if (largeDate) (if (s.locale.language == "ko") "월간 달력" else "Monthly calendar") else s.formatDate(cal.timeInMillis, "monthFmt", "MMM"),
            if (largeDate) null else "$year · " + s.label("events") + " ", if (largeDate) null else monthTodos.size.toString(), inset=dp(ARROW_INSET))
        val inset = if (largeDate) oceanDate(c,s,cal.timeInMillis,w,y0-dp(4f),true) else 0
        y0 += dp(inset)
        ocean?.glass(c,RectF(dp(7f),y0-dp(2f),w-dp(7f),h-dp(7f)),pal,10f)
        dayArrows(c, w)
        val cellW = (w - dp(2 * PAD_X)) / 7f
        val names = text(if (folio) 8.5f else 8f, pal.muted, orbit, if (folio) 0f else 0.08f)
        val dayNames = SHORT_DAYS(s)
        for (i in 0 until 7) drawCenter(c, dayNames[i], dp(PAD_X) + cellW * i + cellW / 2f, baseline(names, y0 + dp(NAMES_H) / 2f), names)
        val gridTop = y0 + dp(NAMES_H)
        // 5주짜리 달은 다섯 줄로 나눠 빈 줄이 남지 않게 (겹칸도 여섯째 줄을 숨긴다)
        val rowsNeeded = if (firstDow + days > 35) 6 else 5
        val cellH = (h - dp(PAD_B) - gridTop) / rowsNeeded
        if (maple || ocean != null || (celestial && ornate)) {
            val left = dp(PAD_X)
            val right = w - left
            for (row in 0..rowsNeeded) ledgerRule(c, left, right, gridTop + cellH * row)
            if (ocean == null && ornate && cellW >= dp(24f)) {
                val line = stroke(Palette.withAlpha(readingAccent, 0.13f), 0.65f)
                for (col in 1..6) {
                    val x = left + cellW * col
                    c.drawLine(x, gridTop, x, h - dp(PAD_B), line)
                }
            }
        }
        val todayKey = s.todayKey(now)
        val np = text(if ((folio || ocean != null) && cellW < dp(16f)) 9f else 11.5f, pal.ink, tabular = true)
        val todayNumber = TextPaint(np).apply {
            if (ocean != null) color = pal.bg else if (pal.family != "gem") color = pal.goldText
            if (celestial) typeface = this@WidgetPainter.style.numeral
        }
        val weekendNumber = TextPaint(np).apply { color = pal.weekend }
        // 칸이 넉넉하면(크게 놓은 위젯) 점 대신 일정 이름을 줄줄이 적는다. 예전에는 크기와 상관없이 점 세 개뿐이라
        // 위젯을 크게 놓아도 무엇이 있는지 보려면 눌러서 앱을 열어야 했다. 들어가는 만큼 적고 넘치면 "+N".
        val lineH = dp(MONTH_LINE_H)
        val numberH = dp(MONTH_NUMBER_H)
        val titled = cellH >= numberH + lineH * 2 && cellW >= dp(if (pal.family == "gem") 45f else 30f)
        val tp = text(8.5f, pal.ink)
        val tpDone = TextPaint(tp).apply { color = pal.muted; isStrikeThruText = true }
        val moreP = text(8f, pal.muted, tabular = true)
        val links = ArrayList<String?>()
        for (cell in 0 until 42) {
            val d = cell - firstDow + 1
            if (d < 1 || d > days) { links += null; continue }
            val col = cell % 7; val row = cell / 7
            val cx = dp(PAD_X) + cellW * col + cellW / 2f
            val cellTop = gridTop + cellH * row
            val tight = folio && cellH < dp(23f)
            val cy = if (titled) cellTop + numberH / 2f + dp(1f) else cellTop + cellH / 2f - dp(if (tight) 0f else 2f)
            val key = String.format(java.util.Locale.US, "%04d-%02d-%02d", year, cal.get(Calendar.MONTH) + 1, d)
            val isToday = key == todayKey
            val weekend = col == 0 || col == 6
            val p = when {
                isToday -> todayNumber
                weekend && ocean == null -> weekendNumber
                else -> np
            }
            if (isToday) {
                val radius = if (folio || ocean != null) min(9.5f, min(cellH, cellW) / (2f * density)) else 9.5f
                if (celestial && ornate && cellW >= dp(24f) && !tight) {
                    val left = cx - cellW / 2f + dp(1f)
                    val cell = RectF(left, cellTop + dp(1f), left + cellW - dp(2f), cellTop + cellH - dp(1f))
                    c.drawRect(cell, fill(Palette.withAlpha(readingAccent, 0.06f)))
                    c.drawRect(cell, stroke(Palette.withAlpha(readingAccent, 0.59f), 0.75f))
                    c.drawCircle(cell.left, cell.top, dp(1f), fill(readingAccent))
                    c.drawCircle(cell.right, cell.bottom, dp(1f), fill(readingAccent))
                } else {
                    style.todayMark(c, cx, cy, radius, pal)
                }
            }
            drawCenter(c, "$d", cx, baseline(p, cy), p)
            val items = monthTodos.filter { it.spans(key) }
            if (titled) {
                // 하루 종일 먼저, 그다음 시작 순
                val ordered = items.sortedWith(compareBy<Snapshot.Todo>({ !it.allDay }, { it.start }))
                val fit = max(0, floor(((cellH - numberH - dp(2f)) / lineH).toDouble()).toInt())
                val shown = if (ordered.size <= fit) ordered.size else max(0, fit - 1)
                val left = cx - cellW / 2f + dp(2.5f)
                val textW = cellW - dp(9f)
                var ly = cellTop + numberH + lineH / 2f
                for (j in 0 until shown) {
                    val td = ordered[j]
                    bullet(c, left + dp(1.5f), ly, 1.4f, td.color, true)
                    val itemPaint = if (td.doneOn(key)) tpDone else tp
                    c.drawText(ellipsize(td.title, itemPaint, textW), left + dp(5f), baseline(itemPaint, ly), itemPaint)
                    ly += lineH
                }
                if (ordered.size > shown) c.drawText("+${ordered.size - shown}", left + dp(5f), baseline(moreP, ly), moreP)
            } else if (tight) {
                if (items.isNotEmpty() && cellW >= dp(21f)) c.drawCircle(cx + dp(8f), cy - dp(3f), dp(1.3f), fill(readingAccent))
            } else if ((pal.family == "gem" || (maple && cellW < dp(31f)) || (celestial && ornate)) && items.isNotEmpty()) {
                val count = if (celestial && cellW >= dp(22f)) "+${items.size}" else items.size.toString()
                drawCenter(c, count, cx, baseline(moreP, cy + dp(10f)), moreP)
            } else {
                val dots = min(items.size, if (ocean != null && cellW < dp(16f)) 1 else 3)
                var dx = cx - dp(5f) * (dots - 1) / 2f
                val dotY = cy + dp(if (folio) 9f else 10f)
                for (j in 0 until dots) { bullet(c, dx, dotY, 1.8f, if (ocean == null) items[j].color else pal.goldText, true); dx += dp(5f) }
            }
            links += "cronos://day/$key"
        }
        return Painted(bmp, cellLinks = links, overlay = Overlay.MONTH, monthRows = rowsNeeded, dateNavigation = showArrows, topInsetDp = inset)
    }

    // ── VII. 기념일 ───────────────────────────────────────────────
    /**
     * 기념일 — 다가오는 기념일 하나를 고리로: 지난 기념일에서 지금까지 온 만큼 고리가 차오른다(꼴은 갈래의 붓 —
     * Celestial 궤도와 달·Ocean 물 고리). Maple은 종이 위 기록표에 날짜와 D-day를 적는다.
     * 넓은 위젯은 고리 오른쪽에 이름·날짜, 그 아래 다음 기념일 둘(모자라면 최근 지난 것).
     * 2026-10-16 다시 짰다 — 예전엔 큰 "D-12" 양옆에 표식, 이름 앞에 작은 아이콘을 늘어놓아 어수선했다(사용자: "모바일 기념일 위젯을 좀 예쁘게").
     */
    private fun anniversary(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        val upcoming = s.anniversaries.sortedBy { it.daysUntilNext(now) }
        val wide = w >= dp(200f)
        if (upcoming.isEmpty()) {
            val y0 = header(c, w, s.label("anniversary"))
            val bp = body(pal.muted)
            c.drawText(ellipsize(s.label("noAnniversaries"), bp, w - dp(2 * PAD_X)), dp(PAD_X), baseline(bp, y0 + dp(14f)), bp)
            return Painted(bmp)
        }
        val first = upcoming[0]
        val dLeft = first.daysUntilNext(now)
        if (maple || ocean != null) {
            val x = dp(PAD_X)
            val right = w - x
            val title = title()
            val leaf = if (ornate && w >= dp(120f) && h >= dp(92f)) dp(19f) else 0f
            c.drawText(ellipsize(s.label("anniversary"), title, right - x - leaf), x, baseline(title, dp(20f)), title)
            if (ocean == null) ledgerRule(c, x, right, dp(32f), 0.46f)
            val remaining = if (dLeft == 0) s.label("dToday") else s.fmt("dday", "n" to dLeft)
            val number = text(if (ocean != null && h >= dp(103f)) 33f else if (h >= dp(88f) || wide) 25f else 18f, readingAccent, style.numeral, tabular = true)
            val bp = text(12.5f, pal.ink, sansMedium)
            val date = s.formatDate(first.nextDate(now))
            val sp = text(9.5f, pal.muted, tabular = true)
            val col = if (wide) x + number.measureText(remaining) + dp(18f) else x
            val numberY = if (!wide && h < dp(88f)) dp(46f) else dp(51f)
            c.drawText(ellipsize(remaining, number, right - x), x, baseline(number, numberY), number)
            val nameY = when { wide -> dp(45f); h >= dp(88f) -> dp(75f); else -> dp(61f) }
            c.drawText(ellipsize(first.title, bp, right - col), col, baseline(bp, nameY), bp)
            if (wide || h >= dp(105f)) c.drawText(ellipsize(date, sp, right - col), col, baseline(sp, nameY + dp(15f)), sp)
            val extraTop = if (wide) dp(78f) else dp(110f)
            for ((index, item) in upcoming.drop(1).take(2).withIndex()) {
                val y = extraTop + dp(21f) * index
                if (y + dp(16f) > h - dp(PAD_B)) break
                ledgerRule(c, x, right, y)
                val n = item.daysUntilNext(now)
                val tag = if (n == 0) s.label("dToday") else s.fmt("dday", "n" to n)
                drawRight(c, tag, right, baseline(sp, y + dp(10f)), sp)
                c.drawText(ellipsize(item.title, bp, right - x - sp.measureText(tag) - dp(7f)), x, baseline(bp, y + dp(10f)), bp)
            }
            return Painted(bmp)
        }
        if (celestial && h < dp(if (wide) 80 else 93)) return compact(c, s, "anniversary", w, h, bmp)
        val since = first.daysSinceLast(now)
        val frac = if (dLeft == 0) 1f else since.toFloat() / (since + dLeft).coerceAtLeast(1)
        val padX = dp(PAD_X)
        val nameP = text(13f, pal.ink, orbit, style.titleSpacing * 0.4f)
        val dateP = text(9.5f, pal.muted, tabular = true)
        val dateText = s.formatDate(first.nextDate(now))

        if (!wide) {
            // 아래 글 두 줄의 자리를 빼고 남는 곳에 고리
            val textBlock = dp(32f)
            val room = min(w - 2 * padX, h - dp(PAD_T) - dp(PAD_B) - textBlock)
            val r = (room / 2f - dp(5f)).coerceAtLeast(dp(15f))
            val cx = w / 2f
            val cy = dp(PAD_T) + dp(5f) + r
            style.countdownRing(c, cx, cy, r, frac, pal)
            ringCenter(c, s, first, dLeft, cx, cy, r)
            val nameY = cy + r + dp(15f)
            drawCenter(c, ellipsize(first.title, nameP, w - 2 * padX), cx, baseline(nameP, nameY), nameP)
            drawCenter(c, ellipsize(dateText, dateP, w - 2 * padX), cx, baseline(dateP, nameY + dp(14f)), dateP)
            return Painted(bmp)
        }

        val r = ((h - dp(PAD_T) - dp(PAD_B)) / 2f - dp(5f)).coerceIn(dp(18f), w * 0.2f)
        val cx = padX + r + dp(5f)
        val cy = h / 2f
        style.countdownRing(c, cx, cy, r, frac, pal)
        ringCenter(c, s, first, dLeft, cx, cy, r)
        val tx = cx + r + dp(18f)
        val tw = w - padX - tx
        val nameBig = text(15f, pal.ink, orbit, style.titleSpacing * 0.4f)
        val top = dp(PAD_T) + dp(6f)
        c.drawText(ellipsize(first.title, nameBig, tw), tx, baseline(nameBig, top + dp(8f)), nameBig)
        c.drawText(ellipsize(dateText, dateP, tw), tx, baseline(dateP, top + dp(25f)), dateP)
        val ruleY = top + dp(36f)
        c.drawLine(tx, ruleY, w - padX, ruleY, stroke(pal.line, 1f))
        // 다음 기념일 — 다가오는 것 다음 둘, 모자라면 최근 지난 것으로
        val rest = ArrayList<Pair<Snapshot.Anniversary, Int>>()
        for (a in upcoming.drop(1)) rest += a to a.daysUntilNext(now)
        if (rest.size < 2) for (a in s.anniversaries.sortedBy { it.daysSinceLast(now) }) {
            if (a === first || rest.any { it.first === a }) continue
            if (a.daysSinceLast(now) in 1..60) rest += a to -a.daysSinceLast(now)
            if (rest.size >= 2) break
        }
        val rowH = dp(20f)
        val rows = min(rest.size, floor(((h - dp(PAD_B) - ruleY - dp(4f)) / rowH).toDouble()).toInt()).coerceIn(0, 2)
        for (i in 0 until rows) {
            val (a, d) = rest[i]
            val rcy = ruleY + dp(4f) + rowH * i + rowH / 2f
            val past = d < 0
            val ddP = text(10.5f, if (past) pal.muted else pal.goldText, style.numeral, 0.04f, tabular = true)
            val ddText = if (past) s.fmt("dPast", "n" to -d) else if (d == 0) s.label("dToday") else s.fmt("dday", "n" to d)
            c.drawText(ddText, tx, baseline(ddP, rcy), ddP)
            val nx = tx + dp(44f)
            val bp = text(12f, if (past) pal.muted else pal.ink)
            c.drawText(ellipsize(a.title, bp, w - padX - nx), nx, baseline(bp, rcy), bp)
        }
        return Painted(bmp)
    }

    /** 고리 안 — 기념일 아이콘(위)과 D-day. "D-" 는 작게, 날 수는 크게. 오늘이면 그날의 말 한 마디 */
    private fun ringCenter(c: Canvas, s: Snapshot, a: Snapshot.Anniversary, dLeft: Int, cx: Float, cy: Float, r: Float) {
        icon(c, a.icon, cx, cy - r * 0.42f, r * 0.15f, pal.goldText)
        val inner = r * 1.5f
        if (dLeft == 0) {
            val tp = text(1f, pal.goldText, style.numeral, 0.04f).apply { textSize = r * 0.42f }
            val label = s.label("dToday")
            while (tp.measureText(label) > inner && tp.textSize > dp(8f)) tp.textSize *= 0.92f
            drawCenter(c, label, cx, baseline(tp, cy + r * 0.12f), tp)
            return
        }
        val big = text(1f, pal.goldText, style.numeral, 0.02f, tabular = true).apply { textSize = r * 0.66f }
        val small = text(1f, pal.goldText, style.numeral, 0.02f).apply { textSize = r * 0.32f }
        val num = "$dLeft"
        // 세 자리 이상이면 고리 안에 들어가게 줄인다
        while (small.measureText("D-") + big.measureText(num) > inner && big.textSize > dp(9f)) { big.textSize *= 0.92f; small.textSize *= 0.92f }
        val total = small.measureText("D-") + big.measureText(num)
        val x0 = cx - total / 2f
        val base = baseline(big, cy + r * 0.14f)
        c.drawText("D-", x0, base, small)
        c.drawText(num, x0 + small.measureText("D-"), base, big)
    }

    /** 기념일 아이콘 (AnniversaryIcons 의 키). 선 하나로 작게 */
    private fun icon(c: Canvas, key: String, cx: Float, cy: Float, r: Float, color: Int) {
        val p = stroke(color, 1f)
        when (key) {
            "ring" -> { c.drawCircle(cx, cy + r * 0.25f, r * 0.75f, p); bullet(c, cx, cy - r * 0.75f, r * 0.3f / density, color, false) }
            "cake" -> {
                c.drawRoundRect(RectF(cx - r * 0.9f, cy - r * 0.1f, cx + r * 0.9f, cy + r * 0.9f), r * 0.2f, r * 0.2f, p)
                c.drawLine(cx, cy - r * 0.1f, cx, cy - r * 0.6f, p); c.drawCircle(cx, cy - r * 0.85f, r * 0.15f, fill(color))
            }
            "heart" -> {
                val path = Path().apply {
                    moveTo(cx, cy + r * 0.9f)
                    cubicTo(cx - r * 1.6f, cy - r * 0.2f, cx - r * 0.6f, cy - r * 1.2f, cx, cy - r * 0.3f)
                    cubicTo(cx + r * 0.6f, cy - r * 1.2f, cx + r * 1.6f, cy - r * 0.2f, cx, cy + r * 0.9f)
                    close()
                }
                c.drawPath(path, p)
            }
            "moon" -> {
                val path = Path().apply {
                    addArc(RectF(cx - r, cy - r, cx + r, cy + r), 60f, 240f)
                    arcTo(RectF(cx - r * 0.55f, cy - r, cx + r * 1.05f, cy + r), 300f, -240f)
                }
                c.drawPath(path, p)
            }
            "flower" -> { for (k in 0 until 5) { val a = PI * 2 * k / 5 - PI / 2; c.drawCircle(cx + (cos(a) * r * 0.6f).toFloat(), cy + (sin(a) * r * 0.6f).toFloat(), r * 0.38f, p) }; c.drawCircle(cx, cy, r * 0.22f, fill(color)) }
            "candle" -> { c.drawRect(cx - r * 0.3f, cy - r * 0.2f, cx + r * 0.3f, cy + r, p); c.drawLine(cx, cy - r * 0.2f, cx, cy - r * 0.55f, p); c.drawCircle(cx, cy - r * 0.8f, r * 0.18f, fill(color)) }
            "gift" -> { c.drawRect(cx - r * 0.9f, cy - r * 0.3f, cx + r * 0.9f, cy + r * 0.9f, p); c.drawLine(cx - r * 0.9f, cy - r * 0.3f, cx + r * 0.9f, cy - r * 0.3f, p); c.drawLine(cx, cy - r * 0.9f, cx, cy + r * 0.9f, p) }
            else -> { // star — 앱의 네 갈래 별
                val path = Path().apply {
                    moveTo(cx, cy - r); cubicTo(cx, cy - r * 0.2f, cx, cy - r * 0.2f, cx + r, cy)
                    cubicTo(cx, cy + r * 0.2f, cx, cy + r * 0.2f, cx, cy + r)
                    cubicTo(cx, cy + r * 0.2f, cx, cy + r * 0.2f, cx - r, cy)
                    cubicTo(cx, cy - r * 0.2f, cx, cy - r * 0.2f, cx, cy - r); close()
                }
                c.drawPath(path, p)
            }
        }
    }

    // ── VIII. 하루 진행 ───────────────────────────────────────────
    private fun dayProgress(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        val key = s.todayKey(now)
        val rows = s.todos.filter { it.spans(key) }
        val done = rows.count { it.doneOn(key) }; val total = rows.size
        val dayFrac = ((now - Snapshot.startOfDay(now)).toFloat() / Snapshot.DAY_MS).coerceIn(0f, 1f)
        val doneFrac = if (total > 0) done.toFloat() / total else 0f
        if (ocean != null && w >= dp(96f) && h >= dp(90f)) {
            val x = dp(12f)
            val cy = dp(46f)
            header(c,w,if (s.locale.language == "ko") "하루 진행" else "Day progress")
            val ring = RectF(x,cy-dp(9f),x+dp(18f),cy+dp(9f))
            c.drawOval(ring,stroke(pal.line,2.5f))
            c.drawArc(ring,-90f,360f*dayFrac,false,stroke(readingAccent,2.5f).apply { strokeCap=Paint.Cap.ROUND })
            val hero = text(26f,pal.ink,style.numeral)
            c.drawText("${(dayFrac*100).toInt()}%",x+dp(24f),baseline(hero,cy),hero)
            val small = sub()
            c.drawText(s.formatDate(now,"timeFmt","HH:mm",s.timeZone),x,baseline(small,dp(70f)),small)
            val summary = "$done / $total " + completionLabel(s)
            c.drawText(ellipsize(summary,small,w-2*x),x,baseline(small,dp(83f)),small)
            return Painted(bmp)
        }
        if (maple) {
            val x = dp(PAD_X)
            val right = w - x
            header(c, w, s.label("dayProgress"))
            val bp = text(10f, pal.ink)
            val mp = text(10f, pal.muted, tabular = true)
            val readingY = dp(46f)
            c.drawText(Snapshot.hhmm(now), x, baseline(bp, readingY), bp)
            drawRight(c, "${(dayFrac * 100).toInt()}%", right, baseline(mp, readingY), mp)
            rail(c, x, right, readingY + dp(10f), dayFrac, mark = false)
            val doneY = if (h < dp(90f)) dp(65f) else dp(76f)
            c.drawText(s.label("done"), x, baseline(bp, doneY), bp)
            drawRight(c, "$done/$total", right, baseline(mp, doneY), mp)
            if (h >= dp(90f)) rail(c, x, right, doneY + dp(10f), doneFrac, mark = false)
            return Painted(bmp)
        }
        if (celestial && h < dp(104f) && w < dp(150f)) return compact(c, s, "dayprogress", w, h, bmp)
        val wide = w >= dp(150f)
        val rOut = if (wide) dp(27f) else dp(22f)
        val cx = if (wide) dp(PAD_X) + rOut + dp(2f) else w / 2f
        val cy = if (wide) h / 2f else dp(PAD_T) + rOut + dp(2f)
        fun ring(r: Float, widthDp: Float, frac: Float, baseAlpha: Float) {
            c.drawCircle(cx, cy, r, stroke(Palette.withAlpha(readingAccent, baseAlpha), widthDp))
            if (frac > 0f) c.drawArc(RectF(cx - r, cy - r, cx + r, cy + r), -90f, 360f * frac, false, stroke(readingAccent, widthDp))
        }
        ring(rOut, 1.5f, dayFrac, 0.25f)
        ring(rOut * 0.74f, 3f, doneFrac, 0.2f)
        if (celestial) style.glyph(c, cx - dp(3.5f), cy, 7f, readingAccent)
        else bullet(c, cx, cy, 4f, readingAccent, true)
        val kp = text(if (celestial) 10f else 9f, pal.goldText, orbit, if (celestial) 0f else 0.2f)
        val vp = text(16f, pal.ink, sansMedium, tabular = true)
        val mp = text(10f, pal.muted, tabular = true)
        val time = Snapshot.hhmm(now)
        if (wide) {
            val tx = cx + rOut + dp(12f)
            c.drawText(s.label("dayProgress"), tx, baseline(kp, cy - dp(16f)), kp)
            c.drawText("$done / $total", tx, baseline(vp, cy), vp)
            c.drawText("$time · ${(dayFrac * 100).toInt()}%", tx, baseline(mp, cy + dp(16f)), mp)
        } else {
            val ty = cy + rOut + dp(12f)
            drawCenter(c, "$done / $total", cx, baseline(vp, ty), vp)
            drawCenter(c, "$time · ${(dayFrac * 100).toInt()}%", cx, baseline(mp, ty + dp(14f)), mp)
        }
        return Painted(bmp)
    }

    // ── IX. 빠른 추가 ─────────────────────────────────────────────
    private fun quickAdd(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        val key = s.todayKey(now)
        val left = s.todos.count { it.spans(key) && !it.doneOn(key) }
        val cy = h / 2f
        if (ocean != null) {
            val radius = min(dp(15f),h*.38f)
            val cx = radius + dp(5f)
            val rim = RectF(cx-radius,cy-radius,cx+radius,cy+radius)
            ocean.glass(c,rim,pal,radius/density)
            c.drawCircle(cx,cy,radius,stroke(pal.line,.8f))
            val pen = stroke(pal.goldText,1.5f).apply { strokeCap=Paint.Cap.ROUND }
            c.drawLine(cx-radius*.4f,cy,cx+radius*.4f,cy,pen)
            c.drawLine(cx,cy-radius*.4f,cx,cy+radius*.4f,pen)
            val x = cx+radius+dp(8f)
            val tp = title()
            val label = s.label("quickAdd").trimEnd('.', '…')
            val hint = s.label("todayLeft")+" "+left
            val hp = sub()
            val right = w-dp(12f)
            val fits = x+tp.measureText(label)+hp.measureText(hint)+dp(9f)<=right
            c.drawText(ellipsize(label,tp,right-x),x,baseline(tp,cy),tp)
            if (fits) drawRight(c,hint,right,baseline(hp,cy),hp)
            return Painted(bmp)
        }
        if (maple || (celestial && ornate)) {
            val leftX = dp(PAD_X)
            val right = w - leftX
            val r = dp(if (maple) 3f else 0.5f)
            val halfH = dp(if (celestial) 11f else 13f)
            val lip = RectF(right - dp(28f), cy - halfH, right, cy + halfH)
            if (maple) c.drawRoundRect(lip, r, r, fill(Palette.withAlpha(readingAccent, if (ornate) 1f else 0.16f)))
            c.drawRoundRect(lip, r, r, stroke(Palette.withAlpha(readingAccent, 0.67f), 0.8f))
            val sign = text(17f, if (maple && ornate) (if (pal.dark) 0xFF2B1C16.toInt() else 0xFFFFF1DA.toInt()) else readingAccent, sansMedium)
            drawCenter(c, "+", lip.centerX(), baseline(sign, cy), sign)
            val tp = title()
            val hint = "${s.label("todayLeft")} $left"
            val hp = sub()
            val label = s.label("quickAdd")
            val hintW = hp.measureText(hint)
            val fieldRight = lip.left - dp(6f)
            val inset = dp(if (ornate) 6f else 0f)
            if (ornate) {
                val field = RectF(leftX, cy - halfH, fieldRight, cy + halfH)
                c.drawRoundRect(field, r, r, stroke(Palette.withAlpha(readingAccent, 0.45f), 0.75f))
            }
            val showHint = fieldRight - leftX - inset * 2f >= hintW + dp(9f) + tp.measureText(label)
            val labelRight = fieldRight - inset - if (showHint) hintW + dp(9f) else 0f
            c.drawText(ellipsize(label, tp, labelRight - leftX - inset), leftX + inset, baseline(tp, cy), tp)
            if (showHint) drawRight(c, hint, fieldRight - inset, baseline(hp, cy), hp)
            return Painted(bmp)
        }
        if (celestial) {
            val cx = dp(PAD_X + 9)
            val line = stroke(readingAccent, 1f).apply { strokeCap = Paint.Cap.ROUND }
            c.drawCircle(cx, cy, dp(8f), line)
            c.drawLine(cx - dp(3f), cy, cx + dp(3f), cy, line)
            c.drawLine(cx, cy - dp(3f), cx, cy + dp(3f), line)
            val x = cx + dp(17f)
            var right = w - dp(PAD_X)
            if (w >= dp(200f)) {
                val hint = "${s.label("todayLeft")} $left"
                val hp = sub()
                drawRight(c, hint, right, baseline(hp, cy), hp)
                right -= hp.measureText(hint) + dp(12f)
            }
            val tp = title()
            c.drawText(ellipsize(s.label("quickAdd"), tp, right - x), x, baseline(tp, cy), tp)
            return Painted(bmp)
        }
        val plus = dp(30f)
        val px = w - dp(PAD_X) - plus
        val action = RectF(px, cy - plus / 2f, px + plus, cy + plus / 2f)
        c.drawRoundRect(action, dp(8f), dp(8f), stroke(pal.gold, 1f))
        val pp = text(18f, pal.goldText, orbit)
        drawCenter(c, "+", px + plus / 2f, baseline(pp, cy), pp)
        var fieldRight = px - dp(10f)
        if (w >= dp(200f)) {
            val cp = text(10f, pal.muted, orbit, 0.14f, tabular = true)
            val ap = text(10f, pal.goldText, orbit, 0.14f, tabular = true)
            drawRight(c, "$left", fieldRight, baseline(ap, cy), ap)
            fieldRight -= ap.measureText("$left")
            val lbl = s.label("todayLeft") + " "
            drawRight(c, lbl, fieldRight, baseline(cp, cy), cp)
            fieldRight -= cp.measureText(lbl) + dp(10f)
        }
        val field = RectF(dp(PAD_X), cy - dp(15f), fieldRight, cy + dp(15f))
        c.drawRoundRect(field, dp(10f), dp(10f), stroke(pal.line, 1f))
        bullet(c, field.left + dp(12f), cy, 3.5f, pal.gold, false)
        val bp = text(12f, pal.muted)
        c.drawText(ellipsize(s.label("quickAdd"), bp, field.width() - dp(30f)), field.left + dp(22f), baseline(bp, cy), bp)
        return Painted(bmp)
    }

    // ── X. 오늘 메모 ──────────────────────────────────────────────
    private fun memo(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        val y0 = header(c, w, s.label("memo"), s.formatDate(now))
        val memoText = if (s.date == s.todayKey(now)) s.memo.trim() else ""
        val empty = memoText.isEmpty()
        if (!maple && ocean == null) {
            val ruleColor = when {
                celestial -> Palette.withAlpha(pal.gold, 0.52f)
                empty -> Palette.withAlpha(pal.gold, 0.4f)
                else -> pal.gold
            }
            val railX = dp(PAD_X) + dp(0.5f)
            c.drawLine(railX, y0 + dp(4f), railX, h - dp(PAD_B) - dp(2f), stroke(ruleColor, 1f))
        }
        val tp = text(12f, if (empty) pal.muted else pal.ink)
        val mapleFrame = (style as? MapleStyle)?.takeIf { ornate && w >= dp(145f) && h >= dp(89f) }
        val x = dp(PAD_X) + dp(if (mapleFrame != null) 6f else if (maple || ocean != null) 2f else 11f)
        val right = w - dp(PAD_X) - dp(if (mapleFrame != null) 19f else 0f)
        val width = (right - x).toInt().coerceAtLeast(10)
        val avail = h - dp(PAD_B) - y0 - dp(2f)
        val lineH = tp.fontMetrics.let { it.descent - it.ascent } * 1.35f
        val maxLines = floor((avail / lineH).toDouble()).toInt().coerceAtLeast(1)
        val shown = if (empty) s.label("noMemo") else memoText
        val layout = StaticLayout.Builder.obtain(shown, 0, shown.length, tp, width)
            .setAlignment(Layout.Alignment.ALIGN_NORMAL).setLineSpacing(0f, 1.35f).setMaxLines(maxLines).setEllipsize(TextUtils.TruncateAt.END).build()
        if (maple || ocean != null) {
            if (mapleFrame != null) {
                val memoArea = RectF(x - dp(4f), y0, w - dp(PAD_X), h - dp(PAD_B))
                c.drawRect(memoArea, stroke(Palette.withAlpha(readingAccent, 0.26f), 0.75f))
                mapleFrame.memoBookmark(c, memoArea.right - dp(4.5f), y0, pal)
            }
            var y = y0 + dp(2f) + layout.getLineBaseline(0) + dp(3f)
            while (y < h - dp(PAD_B)) {
                ledgerRule(c, x, right, y, 0.20f)
                y += lineH
            }
        }
        c.save(); c.translate(x, y0 + dp(2f)); layout.draw(c); c.restore()
        return Painted(bmp)
    }

    // ── XI. 프로젝트 ──────────────────────────────────────────────
    private fun project(c: Canvas, s: Snapshot, w: Float, h: Float, bmp: Bitmap): Painted {
        val items = s.projects
        val y0 = header(c, w, s.label("project"), s.label("inProgress") + " ", if (items.isNotEmpty()) "${items.size}" else null)
        val n = min(items.size, maxRows(h, 0))
        if (items.isEmpty()) {
            val bp = body(pal.muted)
            c.drawText(ellipsize(s.label("noProjects"), bp, w - dp(2 * PAD_X)), dp(PAD_X), baseline(bp, y0 + dp(14f)), bp)
        }
        val links = ArrayList<String?>()
        for (i in 0 until n) {
            val p = items[i]
            val top = y0 + dp(ROW_H) * i
            val cy = top + dp(10f)
            if (maple && ornate) {
                val box = RectF(dp(PAD_X) - dp(3f), top - dp(1f), w - dp(PAD_X) + dp(3f), top + dp(ROW_H) - dp(3f))
                c.drawRect(box, stroke(Palette.withAlpha(readingAccent, 0.25f), 0.7f))
            }
            val dl = p.daysLeft(now)
            val ddText = when { dl == null -> "—"; dl < 0 -> s.fmt("dPast", "n" to -dl); dl == 0 -> s.label("dToday"); else -> s.fmt("dday", "n" to dl) }
            val ddP = text(10f, if (dl == null || dl < 0) pal.muted else pal.goldText, orbit, if (folio) 0f else 0.12f, tabular = true)
            var right = w - dp(PAD_X)
            if (maple && dl != null && w >= dp(150f)) {
                val x0 = right - ddP.measureText(ddText) - dp(10f)
                c.drawRoundRect(RectF(x0, cy - dp(8f), right, cy + dp(8f)), dp(2f), dp(2f),
                    stroke(Palette.withAlpha(readingAccent, if (dl < 0) 0.27f else 0.53f), 0.65f))
                drawRight(c, ddText, right - dp(5f), baseline(ddP, cy), ddP)
                right = x0 - dp(6f)
            } else {
                drawRight(c, ddText, right, baseline(ddP, cy), ddP)
                right -= ddP.measureText(ddText) + dp(8f)
            }
            val cp = text(9.5f, pal.muted, tabular = true)
            val cnt = "${p.done}/${p.total}"
            drawRight(c, cnt, right, baseline(cp, cy), cp)
            right -= cp.measureText(cnt) + dp(8f)
            val bp = body()
            c.drawText(ellipsize(p.title, bp, right - dp(PAD_X)), dp(PAD_X), baseline(bp, cy), bp)
            val by = top + dp(ROW_H) - dp(4f)
            val frac = if (p.total > 0) (p.done.toFloat() / p.total).coerceIn(0f, 1f) else 0f
            rail(c, dp(PAD_X), w - dp(PAD_X), by, frac, mark = false, widthDp = if (celestial) 1.45f else 2f)
            links += "cronos://project/${p.id}"
        }
        return Painted(bmp, rowLinks = links, overlay = Overlay.ROWS)
    }
}

/**
 * 동봉 글꼴(전부 OFL, assets/fonts). Orbit 은 Celestial, 고운바탕·Cormorant Garamond 는 Maple.
 * 고운바탕은 KS X 1001 한글 2,350자와 라틴만 남긴 부분집합이다 — 위젯의 머리글·숫자만 그리므로 충분하다.
 */
object Fonts {
    private val cache = HashMap<String, Typeface>()
    private fun load(context: Context, file: String, fallback: Typeface): Typeface = synchronized(cache) {
        cache.getOrPut(file) { try { Typeface.createFromAsset(context.assets, "fonts/$file") } catch (e: Throwable) { fallback } }
    }
    fun oceanNumeral(context: Context): Typeface = load(context, "InstrumentSerif-Italic.ttf", Typeface.create(Typeface.SERIF, Typeface.ITALIC))
    fun orbit(context: Context): Typeface = load(context, "Orbit-Regular.ttf", Typeface.SANS_SERIF)
    fun gowun(context: Context): Typeface = load(context, "GowunBatang-Regular.ttf", Typeface.SERIF)
}
