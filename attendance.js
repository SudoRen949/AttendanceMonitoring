// sample url amsys.wasmer.app/?sec=4C&sub=CPE412&dt=mm-dd-yyyy

const url = "https://amsys-3.vercel.app/api";
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; // used for alphabetical ordering

const params = new URLSearchParams(window.location.search);
const dateParam = params.get("date");
const sectionParam = params.get("sec");
const subjectParam = params.get("sub");
const facultyParam = params.get("faculty");

const cellOffice = document.getElementById("office").innerText = "Computer Engineering Office";
const cellSubject = document.getElementById("subject");
const cellSchedule = document.getElementById("schedule");
const cellCourse = document.getElementById("course");
const cellBuilding = document.getElementById("building");
const cellStudentNameList = document.getElementById(`page-rows`);

let studentList = [];

async function getDatas()
{
	if ( dateParam.length == 0 || 
		 sectionParam.length == 0 || 
		 subjectParam.length == 0 
	) return;

	// get selected class code
	
	const classCodeResponse = await fetch(`${ url }/${ sectionParam }/${ subjectParam }`);
	if ( !classCodeResponse.ok ) return;
	const classCodeData = (await classCodeResponse.text()).split(" | ");
	if ( classCodeData.length === 0 ) return;
	
	// get the list of enrolled students in that section
	
	const listOfStudentsResponse = await fetch(`${ url }/${ sectionParam }/zNames`);
	if ( !listOfStudentsResponse.ok ) return;
	const listOfStudentsData = (await listOfStudentsResponse.text()).split(',');
	if ( listOfStudentsData.length === 0 ) return;

	// get the attendance list from the last 10 days

	const attendanceListResponse = await fetch(`${ url }/zAttendance`);
	if ( !attendanceListResponse.ok ) return;
	const attendanceListData = await attendanceListResponse.json();
	if ( Object.keys(attendanceListData).length === 0 ) return;

	// fill in attendance dates

	Object.entries(attendanceListData).forEach(([key, value], index) => {
		document.getElementById(`date-${ index }`).innerHTML = `<p style="margin: 0; font-size: 12px;">${ key.split('-')[1] }/${ key.split('-')[2] }/<br/>${ key.split('-')[0] }</p>`;
	});
	
	// fill in office, subject, couse code, class schedule & building/room information

	cellSchedule.innerHTML = "";
	cellBuilding.innerText = "";
	cellCourse.innerText = subjectParam;
	cellSubject.innerText = classCodeData[classCodeData.length-1];

	document.getElementById("faculty").innerText = facultyParam;

	classCodeData.forEach((data, index) => {
		if ( index == classCodeData.length-1 ) return;
		const splittedData = data.split(',');
		cellSchedule.innerHTML += `<br/>`;
		splittedData.forEach((sd, idx) => {
			if ( idx == splittedData.length-1 ) return;
			cellSchedule.innerHTML += `${ sd } `;
		})
		if ( cellBuilding.textContent.length > 0 ) cellBuilding.innerText += ", ";
		cellBuilding.innerText += splittedData[splittedData.length-1].replaceAll('_', '-');
	});
	
	let studentCount = 0, numberNotation;
	
	switch ( parseInt(sectionParam[0]) ) {
		case 1:
			numberNotation = "st";
			break;
		case 2:
			numberNotation = "nd";
			break;
		case 3:
			numberNotation = "rd";
			break;
		case 4:
		case 5:
		case 6:
			numberNotation = "th";
			break;
		default:
			break;
	}

	// display the list of student in alphabetical order

	Array.from(letters).forEach((char, index) => {
		listOfStudentsData.forEach((student, index) => {
			const splittedStudentData = student.split('-');
			if ( splittedStudentData[0][0] !== char || cellStudentNameList.textContent.includes(splittedStudentData[0]) ) return;
			cellStudentNameList.innerHTML += `
				<tr id="s-${ studentCount }">
					<td>${ studentCount + 1 }</td>
					<td>${ splittedStudentData[0].replaceAll('_', ' ') }</td>
					<td>CPE ${ sectionParam[0] }${ numberNotation } Year</td>
				</tr>
			`;
			for ( var j = 0; j < 10; ++j ) document.getElementById(`s-${ studentCount }`).innerHTML += `<td id="m-${ studentCount }${ j }"></td>`;
			studentList.push(student);
			studentCount++;
		});
	});

	// fill in attendance remarks of each students

	studentList.forEach((student, studentIndex) => {
		Object.entries(attendanceListData).forEach(([key, value], dateIndex) => {
			let attendanceMark = attendanceListData[key]?.[sectionParam]?.[subjectParam]?.indexOf(`${ student }-Time`) != -1;
			document.getElementById(`m-${ studentIndex }${ dateIndex }`).innerHTML = ( attendanceMark ) ? "&#10004;" : "&#10005;";
		});
	});

	// download the pdf page automatically

	saveSoftcopy();
}

function saveSoftcopy()
{
	const e = document.getElementById("main-page");
	const options = {
		margin: 0.25,
		filename: `${ sectionParam.toUpperCase() }_${ subjectParam.toUpperCase() }_ATTENDANCE_REPORT_${ new Date().toISOString().split('T')[0] }.pdf`,
		// image: { type: 'jpeg', quality: 1 },
		html2canvas: { scale: 3, useCORS: true },
		jsPDF: { unit: 'in', format: 'a4', orientation: 'landscape' },
		pagebreak: { mode: [ 'css', 'legacy' ], avoid: [ 'tr' ] }
	};

	html2pdf().set(options).from(e).save();
}

getDatas();
