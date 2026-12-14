import { useMemo, useState } from 'react'

import Header from '../components/Header'
import CompetitionCard from '../components/CompetitionCard'
import heroImage from '../assets/competitions-hero.jpg'

import '../styles/competitions.css'

const competitionModules = import.meta.glob('../data/competitions/*.json', {
  eager: true,
})

const competitionWeeks = Object.values(competitionModules).map(
  module => module.default,
)

function parseCompetitionDate(date) {
  const [year, month, day] = date.split('-').map(Number)

  return new Date(year, month - 1, day)
}

function formatWeekendParts(date) {
  const start = parseCompetitionDate(date)
  const end = parseCompetitionDate(date)

  end.setDate(start.getDate() + 1)

  const startMonth = start
    .toLocaleDateString('es-ES', { month: 'short' })
    .replace('.', '')
    .toUpperCase()
  const endMonth = end
    .toLocaleDateString('es-ES', { month: 'short' })
    .replace('.', '')
    .toUpperCase()
  const startDay = start.getDate()
  const endDay = end.getDate()
  const endYear = end.getFullYear()

  if (start.getFullYear() !== endYear) {
    return {
      label: `${startDay} ${startMonth} ${start.getFullYear()} — ${endDay} ${endMonth} ${endYear}`,
    }
  }

  if (start.getMonth() !== end.getMonth()) {
    return {
      label: `${startDay} ${startMonth} — ${endDay} ${endMonth} ${endYear}`,
    }
  }

  return {
    label: `${startDay}–${endDay} ${endMonth} ${endYear}`,
  }
}

function Competitions() {
  const sortedWeeks = useMemo(() => {
    return [...competitionWeeks].sort(
      (a, b) =>
        parseCompetitionDate(b.date).getTime() -
        parseCompetitionDate(a.date).getTime(),
    )
  }, [])

  const [selectedDate, setSelectedDate] = useState(sortedWeeks[0]?.date)
  const [showFilters, setShowFilters] = useState(false)

  const currentWeek =
    sortedWeeks.find(week => week.date === selectedDate) || sortedWeeks[0]

  const currentWeekend = formatWeekendParts(currentWeek.date)
  const selectedDateParts = parseCompetitionDate(currentWeek.date)
  const selectedYear = selectedDateParts.getFullYear()
  const selectedMonth = selectedDateParts.getMonth()
  const years = useMemo(
    () => [
      ...new Set(
        sortedWeeks.map(week =>
          parseCompetitionDate(week.date).getFullYear(),
        ),
      ),
    ],
    [sortedWeeks],
  )

  const monthsForYear = useMemo(() => {
    const months = new Map()

    sortedWeeks.forEach(week => {
      const date = parseCompetitionDate(week.date)

      if (date.getFullYear() === selectedYear) {
        months.set(date.getMonth(), {
          value: date.getMonth(),
          label: date.toLocaleDateString('es-ES', { month: 'long' }),
        })
      }
    })

    return [...months.values()].sort((a, b) => a.value - b.value)
  }, [selectedYear, sortedWeeks])

  const weeksByMonth = useMemo(() => {
    return sortedWeeks.filter(week => {
      const date = parseCompetitionDate(week.date)

      return (
        date.getFullYear() === selectedYear &&
        date.getMonth() === selectedMonth
      )
    })
  }, [selectedMonth, selectedYear, sortedWeeks])

  const changeYear = year => {
    const firstWeekOfYear = sortedWeeks.find(
      week => parseCompetitionDate(week.date).getFullYear() === Number(year),
    )

    if (firstWeekOfYear) {
      setSelectedDate(firstWeekOfYear.date)
    }
  }

  const changeMonth = month => {
    const firstWeekOfMonth = sortedWeeks.find(week => {
      const date = parseCompetitionDate(week.date)

      return (
        date.getFullYear() === selectedYear &&
        date.getMonth() === Number(month)
      )
    })

    if (firstWeekOfMonth) {
      setSelectedDate(firstWeekOfMonth.date)
    }
  }

  const selectWeekend = date => {
    setSelectedDate(date)
    setShowFilters(false)
  }

  return (
    <main
      className="competitions-page"
      style={{ '--competitions-bg': `url(${heroImage})` }}
    >
      <Header />

      <section className="competitions-hero">
        <div className="competitions-hero-content">
          <h1>
            Valientes <span>con dorsal</span>
          </h1>

          <p>
            {currentWeek.subtitle}. {currentWeek.intro}
          </p>

          <div className="competitions-filter-area">
            <button
              type="button"
              className={
                showFilters
                  ? 'weekend-filter-button active'
                  : 'weekend-filter-button'
              }
              aria-expanded={showFilters}
              aria-controls="competition-filter-panel"
              onClick={() => setShowFilters(!showFilters)}
            >
              <span className="weekend-filter-icon">▣</span>

              <strong>
                Finde del <em>{currentWeekend.label}</em>
              </strong>

              <span className="weekend-filter-arrow">⌄</span>
            </button>

            {showFilters && (
              <div
                className="competition-filter-panel"
                id="competition-filter-panel"
              >
                <div className="competition-filter-head">
                  <strong>Cambiar finde</strong>

                  <button
                    type="button"
                    onClick={() => setShowFilters(false)}
                    aria-label="Cerrar filtro"
                  >
                    ✕
                  </button>
                </div>

                <div className="filter-controls">
                  <label className="filter-select-field filter-year-select">
                    <span>Año</span>
                    <select
                      value={selectedYear}
                      onChange={event => changeYear(event.target.value)}
                    >
                      {years.map(year => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div
                    className="filter-month-grid"
                    role="group"
                    aria-label="Mes"
                  >
                    {monthsForYear.map(month => (
                      <button
                        type="button"
                        key={month.value}
                        className={
                          month.value === selectedMonth
                            ? 'month-option active'
                            : 'month-option'
                        }
                        aria-pressed={month.value === selectedMonth}
                        onClick={() => changeMonth(month.value)}
                      >
                        {month.label}
                      </button>
                    ))}
                  </div>

                  <label className="filter-select-field filter-month-select">
                    <span>Mes</span>
                    <select
                      value={selectedMonth}
                      onChange={event => changeMonth(event.target.value)}
                    >
                      {monthsForYear.map(month => (
                        <option key={month.value} value={month.value}>
                          {month.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <section className="filter-weekends">
                    <span>Fines de semana disponibles</span>

                    <div className="week-options">
                      {weeksByMonth.map(week => {
                        const weekend = formatWeekendParts(week.date)

                        return (
                          <button
                            type="button"
                            key={week.id}
                            className={
                              week.date === selectedDate
                                ? 'week-option active'
                                : 'week-option'
                            }
                            aria-pressed={week.date === selectedDate}
                            onClick={() => selectWeekend(week.date)}
                          >
                            <span className="week-option-date">
                              {weekend.label}
                            </span>
                            <span className="week-option-count">
                              <strong>{week.runners.length}</strong>
                              <small>corredores</small>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </section>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="competitions-section-head">
        <span>Listado oficial KM1</span>
        <h2>Competiciones del finde</h2>
      </section>

      <section className="competitions-grid">
        {currentWeek.runners.map((runner, index) => (
          <CompetitionCard
            key={`${runner.slug}-${index}`}
            runner={runner}
            index={index}
          />
        ))}
      </section>

      <section className="competitions-closing">
        <div className="closing-km1-glow">KM1</div>

        <div className="closing-content">
          {currentWeek.closing.map(text => (
            <p key={text}>{text}</p>
          ))}

          <h2>¡Vamos a por ello equipo!</h2>
        </div>
      </section>
    </main>
  )
}

export default Competitions