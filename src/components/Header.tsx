import { ChevronLeft, ChevronRight, Calendar, Archive, Home } from 'lucide-react';
import { useWeekStore } from '@/store/useWeekStore';
import { getWeekRangeDisplay, getCurrentWeekKey } from '@/utils/dateUtils';
import { useLocation, useNavigate } from 'react-router-dom';

export function Header() {
  const { viewWeek, isArchivedView, goToPreviousWeek, goToNextWeek, goToCurrentWeek } = useWeekStore();
  const location = useLocation();
  const navigate = useNavigate();

  const currentWeekKey = getCurrentWeekKey();
  const isCurrentWeek = viewWeek?.weekKey === currentWeekKey && !isArchivedView;
  const isArchivePage = location.pathname === '/archive';

  const weekRangeDisplay = viewWeek
    ? getWeekRangeDisplay(viewWeek.startDate, viewWeek.endDate)
    : '';

  return (
    <header className="w-full bg-white/80 backdrop-blur-sm border-b border-board-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-day-0 to-day-2 flex items-center justify-center shadow-sm">
            <Calendar className="w-5 h-5 text-board-text" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-board-text">便利贴周计划</h1>
            <p className="text-xs text-board-textMuted">双击空白处添加便利贴</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isArchivePage && (
            <>
              <button
                onClick={goToPreviousWeek}
                className="p-2 rounded-lg hover:bg-board-bg transition-colors"
                title="上一周"
              >
                <ChevronLeft className="w-5 h-5 text-board-text" />
              </button>

              <div className="flex flex-col items-center min-w-[200px]">
                <span className="text-sm font-display font-semibold text-board-text">
                  {weekRangeDisplay}
                </span>
                {isArchivedView && (
                  <span className="text-xs text-amber-600 font-medium">已归档</span>
                )}
              </div>

              <button
                onClick={goToNextWeek}
                className="p-2 rounded-lg hover:bg-board-bg transition-colors"
                title="下一周"
                disabled={isCurrentWeek}
              >
                <ChevronRight className={`w-5 h-5 ${isCurrentWeek ? 'text-board-border' : 'text-board-text'}`} />
              </button>

              {!isCurrentWeek && (
                <button
                  onClick={goToCurrentWeek}
                  className="ml-2 px-3 py-1.5 rounded-lg bg-board-text text-white text-sm font-medium hover:bg-board-text/90 transition-colors"
                >
                  回到本周
                </button>
              )}
            </>
          )}

          {isArchivePage ? (
            <button
              onClick={() => navigate('/')}
              className="ml-2 px-3 py-2 rounded-lg bg-board-bg text-board-text text-sm font-medium hover:bg-board-border/50 transition-colors flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              返回本周
            </button>
          ) : (
            <button
              onClick={() => navigate('/archive')}
              className="ml-2 px-3 py-2 rounded-lg bg-board-bg text-board-text text-sm font-medium hover:bg-board-border/50 transition-colors flex items-center gap-2"
            >
              <Archive className="w-4 h-4" />
              历史归档
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
