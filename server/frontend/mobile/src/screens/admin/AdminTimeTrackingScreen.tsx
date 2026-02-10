import React, { useEffect, useState, useContext, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../../context/AuthContext';
import { listProjects, listEmployees, listTimeEntries } from '../../api/endpoints';
import Card from '../../components/shared/Card';

export default function AdminTimeTrackingScreen() {
  const navigation = useNavigation<any>();
  const { user } = useContext(AuthContext);
  
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [currentMonth, setCurrentMonth] = useState<Date>(() => new Date());
  const [selectedDateEntries, setSelectedDateEntries] = useState<any[]>([]);
  const [allEmployees, setAllEmployees] = useState<any[]>([]);
  const [allProjects, setAllProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const holidays = useMemo(() => new Set<string>([
    '2025-01-01', '2025-01-26', '2025-08-15', '2025-10-02', '2025-12-25',
  ]), []);

  const loadData = async () => {
    try {
      const [employeesRes, projectsRes, entriesRes] = await Promise.all([
        listEmployees({ page: 1, limit: 500 }),
        listProjects({ page: 1, limit: 500 }),
        listTimeEntries({ page: 1, limit: 1000 }),
      ]);
      setAllEmployees(employeesRes.employees || []);
      setAllProjects(projectsRes.projects || []);
      
      const dateStr = selectedDate;
      const filtered = (entriesRes.timeEntries || []).filter((e: any) => String(e.start_time || '').slice(0,10) === dateStr);
      
      const mapped = filtered.map((e: any) => ({
        id: e.id,
        employeeId: e.employee_id,
        employeeName: `${e.first_name || ''} ${e.last_name || ''}`.trim(),
        projectId: e.project_id,
        projectName: e.project_name,
        hours: (e.duration_minutes || 0) / 60,
        description: e.description,
        date: String(e.start_time).slice(0,10),
        startTime: e.start_time,
        endTime: e.end_time,
      }));
      setSelectedDateEntries(mapped);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const loadEntriesForDate = async (dateStr: string) => {
    try {
      const res = await listTimeEntries({ page: 1, limit: 1000, startDate: `${dateStr}T00:00:00`, endDate: `${dateStr}T23:59:59` });
      const mapped = (res.timeEntries || []).map((e: any) => ({
        id: e.id,
        employeeId: e.employee_id,
        employeeName: `${e.first_name || ''} ${e.last_name || ''}`.trim(),
        projectId: e.project_id,
        projectName: e.project_name,
        hours: (e.duration_minutes || 0) / 60,
        description: e.description,
        date: String(e.start_time).slice(0,10),
        startTime: e.start_time,
        endTime: e.end_time,
      }));
      setSelectedDateEntries(mapped);
    } catch (error) {
      console.error('Failed to load entries for date:', error);
    }
  };

  useEffect(() => {
    loadData().finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadEntriesForDate(selectedDate);
  }, [selectedDate]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const renderCalendar = () => {
    const first = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const startDay = (first.getDay() + 6) % 7; 
    const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
    const rows: React.ReactElement[] = [];
    let dayCounter = 1 - startDay;
    const todayStr = new Date().toISOString().split('T')[0];

    for (let r = 0; r < 6; r++) {
      const cells: React.ReactElement[] = [];
      for (let c = 0; c < 7; c++) {
        const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), dayCounter);
        const inMonth = d.getMonth() === currentMonth.getMonth();
        const dateStr = d.toISOString().split('T')[0];
        const isHoliday = holidays.has(dateStr);
        const isToday = dateStr === todayStr;
        const isPastOrToday = d <= new Date();
        const isWeekend = d.getDay() === 0 || d.getDay() === 6;
        const isSelected = dateStr === selectedDate;
        const selectable = inMonth && isPastOrToday && !isHoliday;
        const hasEntries = selectedDateEntries.some(entry => entry.date === dateStr);

        cells.push(
          <TouchableOpacity
            key={c}
            onPress={() => selectable && setSelectedDate(dateStr)}
            disabled={!selectable}
            style={[
              styles.calendarDay,
              isSelected && styles.selectedDay,
              hasEntries && styles.dayWithEntries,
              !selectable && styles.disabledDay
            ]}
          >
            <Text style={[
              styles.dayText,
              isToday && styles.todayText,
              isWeekend && styles.weekendText,
              !selectable && styles.disabledText
            ]}>
              {inMonth ? d.getDate() : ''}
            </Text>
            {hasEntries && <View style={styles.entryIndicator} />}
            {isHoliday && inMonth && <Text style={styles.holidayText}>H</Text>}
          </TouchableOpacity>
        );
        dayCounter++;
      }
      rows.push(<View key={r} style={styles.calendarRow}>{cells}</View>);
    }
    return rows;
  };

  const entriesByEmployee = selectedDateEntries.reduce((acc, entry) => {
    if (!acc[entry.employeeId]) {
      acc[entry.employeeId] = {
        employee: allEmployees.find(emp => emp.id === entry.employeeId) || { name: 'User' },
        entries: []
      };
    }
    acc[entry.employeeId].entries.push(entry);
    return acc;
  }, {} as any);

  const totalHours = selectedDateEntries.reduce((sum, entry) => sum + entry.hours, 0);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7C6AC8" />
        <Text style={styles.loadingText}>Loading Expense Management...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Fixed Header Section */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Expense Management</Text>
          <Text style={styles.subtitle}>Select a date to view entries</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Calendar</Text>
          <Card style={styles.calendarCard}>
            <View style={styles.calendarHeader}>
              <TouchableOpacity onPress={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}>
                <Text style={styles.monthNavButton}>‹</Text>
              </TouchableOpacity>
              <Text style={styles.monthTitle}>
                {currentMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
              </Text>
              <TouchableOpacity onPress={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}>
                <Text style={styles.monthNavButton}>›</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.weekdayHeader}>
              {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (
                <Text key={d} style={styles.weekdayText}>{d}</Text>
              ))}
            </View>
            {renderCalendar()}
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Entries Summary</Text>
          <View style={styles.dateSummary}>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{totalHours.toFixed(1)}h</Text>
              <Text style={styles.summaryLabel}>Total Hours</Text>
            </Card>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{Object.keys(entriesByEmployee).length}</Text>
              <Text style={styles.summaryLabel}>Active Staff</Text>
            </Card>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Employee Entries</Text>
          {selectedDateEntries.length === 0 ? (
            <Card style={styles.emptyStateCard}>
              <Text style={styles.emptyStateTitle}>No Time Entries</Text>
              <Text style={styles.emptyStateSubtitle}>No activity logged for this date</Text>
            </Card>
          ) : (
            Object.values(entriesByEmployee).map((group: any) => (
              <Card key={group.employee.id} style={styles.employeeCard}>
                <View style={styles.employeeHeader}>
                  <View>
                    <Text style={styles.employeeName}>{group.employee.name}</Text>
                    <Text style={styles.employeeRole}>{group.employee.jobTitle || 'Staff'}</Text>
                  </View>
                  <Text style={styles.employeeTotalHours}>{group.entries.reduce((s:any, e:any) => s + e.hours, 0).toFixed(1)}h</Text>
                </View>
                {group.entries.map((entry: any, i: number) => (
                  <View key={i} style={styles.entryItem}>
                    <Text style={styles.entryProject}>{entry.projectName}</Text>
                    <Text style={styles.entryDescription}>{entry.description}</Text>
                  </View>
                ))}
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#666' },
  scrollView: { flex: 1 },
  header: { backgroundColor: '#fff', padding: 20, borderBottomWidth: 1, borderBottomColor: '#e1e5e9' },
  title: { fontSize: 22, fontWeight: '700', color: '#7C6AC8' },
  subtitle: { fontSize: 14, color: '#666' },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#1a1a1a', marginBottom: 12 },
  calendarCard: { padding: 16 },
  calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  monthNavButton: { fontSize: 24, color: '#7C6AC8', padding: 5 },
  monthTitle: { fontSize: 16, fontWeight: '600' },
  weekdayHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  weekdayText: { width: '14%', textAlign: 'center', fontSize: 12, fontWeight: '600', color: '#999' },
  calendarRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  calendarDay: { width: '14%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  selectedDay: { backgroundColor: '#7C6AC8' },
  dayWithEntries: { backgroundColor: '#F0EEF8' },
  disabledDay: { opacity: 0.2 },
  dayText: { fontSize: 14 },
  todayText: { color: '#7C6AC8', fontWeight: 'bold' },
  weekendText: { color: '#666' },
  disabledText: { color: '#ccc' },
  entryIndicator: { position: 'absolute', bottom: 4, width: 4, height: 4, borderRadius: 2, backgroundColor: '#34C759' },
  holidayText: { position: 'absolute', top: 2, right: 2, fontSize: 8, color: '#dc3545' },
  dateSummary: { flexDirection: 'row', gap: 10 },
  summaryCard: { flex: 1, alignItems: 'center', padding: 15 },
  summaryValue: { fontSize: 20, fontWeight: '700', color: '#7C6AC8' },
  summaryLabel: { fontSize: 12, color: '#666' },
  employeeCard: { padding: 15, marginBottom: 10 },
  employeeHeader: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 10, marginBottom: 10 },
  employeeName: { fontSize: 16, fontWeight: '600' },
  employeeRole: { fontSize: 12, color: '#999' },
  employeeTotalHours: { fontSize: 16, fontWeight: '700', color: '#7C6AC8' },
  entryItem: { backgroundColor: '#f8f9fa', padding: 10, borderRadius: 8, marginTop: 5 },
  entryProject: { fontSize: 14, fontWeight: '600' },
  entryDescription: { fontSize: 12, color: '#666' },
  emptyStateCard: { padding: 30, alignItems: 'center' },
  emptyStateTitle: { fontSize: 16, fontWeight: '600', color: '#999' },
  emptyStateSubtitle: { fontSize: 12, color: '#ccc' },
});