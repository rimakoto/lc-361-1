import { useEffect, useState } from 'react';
import { Archive, ChevronRight, CheckCircle, Circle, Calendar } from 'lucide-react';
import { useWeekStore } from '@/store/useWeekStore';
import { getWeekRangeDisplay, formatFullDisplayDate } from '@/utils/dateUtils';
import { Header } from './Header';
import { DayColumn } from './DayColumn';

export function ArchiveViewer() {
  const { archiveList, viewWeek, switchToArchive, refreshArchiveList, initialized, init } = useWeekStore();
  const [selectedWeekKey, setSelectedWeekKey] = useState<string | null>(null);

  useEffect(() => {
    if (!initialized) {
      init();
    }
    refreshArchiveList();
  }, [initialized, init, refreshArchiveList]);

  const handleSelectWeek = (weekKey: string) => {
    setSelectedWeekKey(weekKey);
    switchToArchive(weekKey);
  };

  const selectedWeek = selectedWeekKey ? viewWeek : null;

  return (
    <div className="min-h-screen bg-board-bg">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-display font-bold text-board-text mb-2 flex items-center gap-2">
            <Archive className="w-6 h-6" />
            历史归档
          </h2>
          <p className="text-board-textMuted text-sm">
            查看过去的周计划记录，数据自动归档保存
          </p>
        </div>

        <div className="flex gap-6">
          <div className="w-80 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-board-border overflow-hidden">
              <div className="p-4 border-b border-board-border">
              <h3 className="font-display font-semibold text-board-text">归档周列表</h3>
              </div>
              
              {archiveList.length === 0 ? (
                <div className="p-8 text-center text-board-textMuted">
                  <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">暂无归档记录</p>
                  <p className="text-xs mt-1">当进入新的一周后，上周计划将自动归档</p>
                </div>
              ) : (
                <div className="divide-y divide-board-border/50 max-h-[60vh] overflow-y-auto">
                  {archiveList.map((archive) => {
                    const isSelected = selectedWeekKey === archive.weekKey;
                    const completionRate = archive.noteCount > 0
                      ? Math.round((archive.completedCount / archive.noteCount) * 100)
                      : 0;
                    
                    return (
                      <button
                        key={archive.weekKey}
                        onClick={() => handleSelectWeek(archive.weekKey)}
                        className={`
                          w-full p-4 text-left transition-colors flex items-center justify-between
                          ${isSelected 
                            ? 'bg-day-3/30 border-l-4 border-day-3' 
                            : 'hover:bg-board-bg border-l-4 border-transparent'
                          }
                        `}
                      >
                        <div>
                          <p className="font-medium text-board-text text-sm">
                            {getWeekRangeDisplay(archive.startDate, archive.endDate)}
                          </p>
                          <p className="text-xs text-board-textMuted mt-1">
                            归档于 {formatFullDisplayDate(archive.archivedAt)}
                          </p>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="text-xs text-board-textMuted flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-green-500" />
                              {archive.completedCount} 完成
                            </span>
                            <span className="text-xs text-board-textMuted flex items-center gap-1">
                              <Circle className="w-3 h-3" />
                              {archive.noteCount} 总计
                            </span>
                            {archive.noteCount > 0 && (
                              <span className="text-xs font-medium" style={{ color: completionRate >= 70 ? '#22c55e' : completionRate >= 40 ? '#f59e0b' : '#ef4444' }}>
                                {completionRate}%
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'rotate-90' : ''} ${isSelected ? 'text-day-3' : 'text-board-textMuted'}`} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex-1">
            {selectedWeek && selectedWeek.days ? (
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display font-semibold text-board-text">
                    {getWeekRangeDisplay(selectedWeek.startDate, selectedWeek.endDate)}
                  </h3>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium">
                    只读模式
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-3 h-[calc(100vh-300px)]">
                  {selectedWeek.days.map((dayData, index) => (
                    <DayColumn
                      key={dayData.date}
                      dayData={dayData}
                      dayIndex={index}
                      isReadOnly={true}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-[calc(100vh-300px)] bg-white/50 rounded-xl border-2 border-dashed border-board-border">
                <div className="text-center text-board-textMuted">
                  <Archive className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-medium">选择一个归档周查看详情</p>
                  <p className="text-sm mt-1">点击左侧列表中的任意一周</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
