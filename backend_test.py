import requests
import sys
import json
from datetime import datetime, timedelta

class ProductivityHubAPITester:
    def __init__(self, base_url="https://productivity-hub-115.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, description=""):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                if response.content:
                    try:
                        response_data = response.json()
                        print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    except:
                        print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")

            self.test_results.append({
                "name": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "description": description
            })

            return success, response.json() if success and response.content else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({
                "name": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": "ERROR",
                "success": False,
                "error": str(e),
                "description": description
            })
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200, description="Basic API connectivity test")

    def test_todos_crud(self):
        """Test Todo CRUD operations"""
        print("\n📝 Testing Todo CRUD Operations...")
        
        # Create todo
        success, todo = self.run_test(
            "Create Todo", "POST", "todos", 200,
            {"text": "Test todo task", "priority": "high"},
            "Create a new todo with high priority"
        )
        if not success:
            return False
        
        todo_id = todo.get('id')
        if not todo_id:
            print("❌ No todo ID returned")
            return False

        # Get all todos
        success, todos = self.run_test("Get All Todos", "GET", "todos", 200, description="Fetch all todos")
        if not success:
            return False

        # Update todo
        success, updated_todo = self.run_test(
            "Update Todo", "PUT", f"todos/{todo_id}", 200,
            {"completed": True, "priority": "medium"},
            "Mark todo as completed and change priority"
        )
        if not success:
            return False

        # Delete todo
        success, _ = self.run_test("Delete Todo", "DELETE", f"todos/{todo_id}", 200, description="Delete the test todo")
        return success

    def test_notes_crud(self):
        """Test Notes CRUD operations"""
        print("\n📄 Testing Notes CRUD Operations...")
        
        # Create note
        success, note = self.run_test(
            "Create Note", "POST", "notes", 200,
            {"text": "Test quick note", "type": "quick"},
            "Create a quick note"
        )
        if not success:
            return False
        
        note_id = note.get('id')
        if not note_id:
            print("❌ No note ID returned")
            return False

        # Get all notes
        success, notes = self.run_test("Get All Notes", "GET", "notes", 200, description="Fetch all notes")
        if not success:
            return False

        # Delete note
        success, _ = self.run_test("Delete Note", "DELETE", f"notes/{note_id}", 200, description="Delete the test note")
        return success

    def test_habits_crud(self):
        """Test Habits CRUD operations"""
        print("\n🎯 Testing Habits CRUD Operations...")
        
        # Create habit
        success, habit = self.run_test(
            "Create Habit", "POST", "habits", 200,
            {"name": "Test daily habit"},
            "Create a new habit"
        )
        if not success:
            return False
        
        habit_id = habit.get('id')
        if not habit_id:
            print("❌ No habit ID returned")
            return False

        # Get all habits
        success, habits = self.run_test("Get All Habits", "GET", "habits", 200, description="Fetch all habits")
        if not success:
            return False

        # Update habit with completed dates
        today = datetime.now().strftime('%Y-%m-%d')
        success, updated_habit = self.run_test(
            "Update Habit", "PUT", f"habits/{habit_id}", 200,
            {"completed_dates": [today]},
            "Mark habit as completed for today"
        )
        if not success:
            return False

        # Delete habit
        success, _ = self.run_test("Delete Habit", "DELETE", f"habits/{habit_id}", 200, description="Delete the test habit")
        return success

    def test_journal_crud(self):
        """Test Journal CRUD operations"""
        print("\n📖 Testing Journal CRUD Operations...")
        
        today = datetime.now().strftime('%Y-%m-%d')
        
        # Create journal entry
        success, journal = self.run_test(
            "Create Journal", "POST", "journal", 200,
            {"date": today, "content": "Test journal entry", "mood": "Happy"},
            "Create a journal entry for today"
        )
        if not success:
            return False

        # Get all journal entries
        success, journals = self.run_test("Get All Journals", "GET", "journal", 200, description="Fetch all journal entries")
        if not success:
            return False

        # Get journal by date
        success, journal_by_date = self.run_test(
            "Get Journal by Date", "GET", f"journal/{today}", 200,
            description="Fetch journal entry for specific date"
        )
        return success

    def test_goals_crud(self):
        """Test Goals CRUD operations"""
        print("\n🎯 Testing Goals CRUD Operations...")
        
        target_date = (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d')
        
        # Create goal
        success, goal = self.run_test(
            "Create Goal", "POST", "goals", 200,
            {"title": "Test Goal", "description": "Test goal description", "target_date": target_date, "type": "weekly"},
            "Create a new goal"
        )
        if not success:
            return False
        
        goal_id = goal.get('id')
        if not goal_id:
            print("❌ No goal ID returned")
            return False

        # Get all goals
        success, goals = self.run_test("Get All Goals", "GET", "goals", 200, description="Fetch all goals")
        if not success:
            return False

        # Update goal progress
        success, updated_goal = self.run_test(
            "Update Goal Progress", "PUT", f"goals/{goal_id}", 200,
            {"progress": 50},
            "Update goal progress to 50%"
        )
        if not success:
            return False

        # Delete goal
        success, _ = self.run_test("Delete Goal", "DELETE", f"goals/{goal_id}", 200, description="Delete the test goal")
        return success

    def test_moods_crud(self):
        """Test Moods CRUD operations"""
        print("\n😊 Testing Moods CRUD Operations...")
        
        today = datetime.now().strftime('%Y-%m-%d')
        
        # Create mood
        success, mood = self.run_test(
            "Create Mood", "POST", "moods", 200,
            {"date": today, "mood": "Great", "note": "Feeling awesome today!"},
            "Create a mood entry for today"
        )
        if not success:
            return False

        # Get all moods
        success, moods = self.run_test("Get All Moods", "GET", "moods", 200, description="Fetch all mood entries")
        return success

    def test_pomodoro_crud(self):
        """Test Pomodoro CRUD operations"""
        print("\n⏰ Testing Pomodoro CRUD Operations...")
        
        # Create pomodoro session
        success, pomodoro = self.run_test(
            "Create Pomodoro Session", "POST", "pomodoro", 200,
            {"task_name": "Test task", "duration": 25},
            "Create a pomodoro session"
        )
        if not success:
            return False

        # Get all pomodoro sessions
        success, sessions = self.run_test("Get All Pomodoro Sessions", "GET", "pomodoro", 200, description="Fetch all pomodoro sessions")
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Productivity Hub API Tests...")
        print(f"Testing against: {self.base_url}")
        
        # Test basic connectivity
        if not self.test_root_endpoint():
            print("❌ Basic connectivity failed, stopping tests")
            return False

        # Test all CRUD operations
        test_methods = [
            self.test_todos_crud,
            self.test_notes_crud,
            self.test_habits_crud,
            self.test_journal_crud,
            self.test_goals_crud,
            self.test_moods_crud,
            self.test_pomodoro_crud
        ]

        for test_method in test_methods:
            try:
                test_method()
            except Exception as e:
                print(f"❌ Test {test_method.__name__} failed with error: {str(e)}")

        # Print final results
        print(f"\n📊 Final Results: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = ProductivityHubAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            "summary": {
                "total_tests": tester.tests_run,
                "passed_tests": tester.tests_passed,
                "success_rate": (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
            },
            "detailed_results": tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())