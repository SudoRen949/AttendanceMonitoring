// sample url amsys.wasmer.app/?sec=4C&sub=CPE412&dt=mm-dd-yyyy

const url = "https://amsys-3.vercel.app/api";
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; // used for alphabetical ordering

const params = new URLSearchParams(window.location.search);
const dateParam = params.get("dt");
const sectionParam = params.get("sec");
const subjectParam = params.get("sub");

const cellOffice = document.getElementById("office").innerText = "Computer Engineering Office";
const cellSubject = document.getElementById("subject");
const cellSchedule = document.getElementById("schedule");
const cellCourse = document.getElementById("course");
const cellBuilding = document.getElementById("building");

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
	
	// fill in office, subject, couse code, class schedule & building/room information

	cellSchedule.innerHTML = "";
	cellBuilding.innerText = "";
	cellCourse.innerText = subjectParam;
	cellSubject.innerText = classCodeData[classCodeData.length-1];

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

	for ( let i = 0; i < 3; ++i )
	{
		// fill in attendance dates

		Object.entries(attendanceListData).forEach(([key, value], index) => {
			document.getElementById(`date-${ index }${ i+1 }`).innerText = key;
		});

		// display the list of student in alphabetical order

		const cellStudentNameList = document.getElementById(`page-rows${ i+1 }`);

		Array.from(letters).forEach((char, index) => {
			listOfStudentsData.forEach((student, index) => {
				if ( ( i == 0 && index > 9 ) || ( i == 1 && index < 10 ) ) return;
				const splittedStudentData = student.split('-');
				if ( splittedStudentData[0][0] !== char || cellStudentNameList.textContent.includes(splittedStudentData[0]) ) return;
				cellStudentNameList.innerHTML += `
					<tr id="s-${ studentCount }${ i+1 }">
						<td>${ studentCount + 1 }</td>
						<td>${ splittedStudentData[0].replaceAll('_', ' ') }</td>
						<td>CPE ${ sectionParam[0] }${ numberNotation } Year</td>
					</tr>
				`;
				for ( var j = 0; j < 10; ++j ) document.getElementById(`s-${ studentCount }${ i+1 }`).innerHTML += `<td id="m-${ studentCount }${ j }_${ i+1 }"></td>`;
				studentList.push(student);
				studentCount++;
			});
		});

		// fill in attendance remarks of each students

		studentList.forEach((student, studentIndex) => {
			Object.entries(attendanceListData).forEach(([key, value], dateIndex) => {
				let attendanceMark = attendanceListData[key]?.[sectionParam]?.[subjectParam]?.indexOf(`${ student }-Time`) != -1;
				document.getElementById(`m-${ studentIndex }${ dateIndex }_${ i+1 }`).innerHTML = ( attendanceMark ) ? "&#10004;" : "&#10005;";
			});
		});
	}

	// go to download as pdf page automatically

	setTimeout(saveSoftcopy, 1000);
}

function saveSoftcopy()
{
	const e = document.getElementById("mainPage");
	const options = {
		margin: [ 0, 0, 10, 0 ],
		filename: `${ sectionParam.toLowerCase() }_${ subjectParam.toLowerCase() }_attendance_report_${ new Date().toISOString().split('T')[0] }.pdf`,
		image: { type: 'jpeg', quality: 0.98 },
		html2canvas: { scale: 2, useCORS: true },
		jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' },
		pagebreak: { mode: [ 'avoid-all', 'css', 'legacy' ] }
	};

	html2pdf().set(options).from(e).save();
}

function addBlankRows(element, rows)
{
	tbody = document.getElementById(element);
	for ( let i = 0; i < rows; ++i ) {
		const row = document.createElement("tr");
		for ( let j = 0; j < 13; ++j ) {
			row.appendChild(document.createElement("td"));
		}
		tbody.appendChild(row);
	}
}

// getDatas();
addBlankRows("page-one-rows",10);
addBlankRows("page-two-rows",32);
