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
const cellStudentNameList = document.getElementById("page-rows");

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
		document.getElementById(`date-${ index }`).innerText = key;
	});
	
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

	// display the list of student in alphabetical order
	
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
			// let studentMark = "absent";
			// if (  ) studentMark = "present";
			for ( var i = 0; i < 10; ++i ) document.getElementById(`s-${ studentCount }`).innerHTML += `<td id="m-${ studentCount }${ i }"></td>`;
			studentList.push(student);
			studentCount++;
		});
	});

	// fill in attendance remarks of each students

	studentList.forEach((student, studentIndex) => {
		Object.entries(attendanceListData).forEach(([key, value], dateIndex) => {
			let attendanceMark = attendanceListData[key]?.[sectionParam]?.[subjectParam]?.includes(student);
			document.getElementById(`m-${ studentIndex }${ dateIndex }`).innerText = ( attendanceMark ) ? "&#10004;" : "&#10005;";
		});
	});

	// get all attendance data
	// const attendanceQRResponse = await fetch(`${ url }/zGeneratedURLParam`);
	// if ( !response.ok ) return;
	// const data = await response.text();
	// if ( data.length == 0 ) return;

	// student lists
	// const newData = data.split(',');
	// const rows = document.getElementById("page-rows");
	// rows.innerText = "";
	// document.getElementById('office').innerText = newData[newData.length-3];
	// document.getElementById('subject').innerText = newData[newData.length-1].split('|')[newData[newData.length-1].split('|').length-1];
	// newData[newData.length-1].split('|').forEach((a, i) => {
	// 	if ( i % 2 != 0 || i == 6 ) return;
	// 	document.getElementById('schedule').innerHTML += `<br/>${a}`;
	// });
	// document.getElementById('course').innerText = newData[newData.length-2];
	// newData[newData.length-1].split('|').forEach((a, i) => {
	// 	const building = document.getElementById('building');
	// 	if ( i % 2 == 0 || i == 6 ) return;
	// 	if ( building.textContent.includes(a.split(' ')[1].replaceAll('_','-')) ) return;
	// 	if ( building.textContent.length > 0 ) building.innerHTML += ', ';
	// 	building.innerHTML += `${a.split(' ')[1].replaceAll('_','-')}`;
	// })
	// // document.getElementById('building').innerText = newData[newData.length-1].split('|')[1].split(' ')[1].replaceAll('_','-');
	// for ( let i = 0; i < letters.length; ++i ) {
	// 	for ( let j = 0; j < newData.length-5; ++j ) {
	// 		const ids = newData[j].split('-');
	// 		if (ids[0][0] != letters[i] || rows.textContent.includes(ids[0]) ) continue;
	// 		// adds cells for the index no, student name, and the course & year
	// 		rows.innerHTML += `
	// 			<tr id="s-${ j + 1 }">
	// 				<td>${ j + 1 }</td>
	// 				<td>${ ids[0].replaceAll("_", " ") }</td>
	// 				<td>${ newData[newData.length-4] }</td>
	// 			</tr>
	// 		`;
	// 	}
	// }
	// // date rows
	// const dateRow = document.getElementById("dateRow");
	// const dateResponse = await fetch(`${ url }/zAttendance`);
	// if ( !dateResponse.ok ) return;
	// const dateData = await dateResponse.json();
	// if ( Object.keys(dateData).length == 0 ) return;
	// const allDateList = Object.keys(dateData);
	// let dateCounter = 0, dateList = [];
	// // adds the 10 latest dates
	// for ( let i = allDateList.length; i >= 0; --i ) {
	// 	if ( dateCounter < 10 ) dateList.unshift(allDateList[i]);
	// 	else break;
	// 	dateCounter++;
	// }
	// // and put it to the cells
	// dateList.forEach((date, index) => {
	// 	if ( date == undefined ) return;
	// 	const dateRowValue = document.getElementById(`date-${index}`);
	// 	dateRowValue.innerText = date;
	// 	for ( let j = 0; j < newData.length-5; ++j ) {
	// 		const ids = newData[j].split('-');
	// 		// adds empty cells for the attendance markings
	// 		for ( let k = 0; k < 10; ++k ) {
	// 			document.getElementById(`s-${j+1}`).innerHTML += `<td id="a-${j+1}${k+1}_${date}"></td>`;
	// 		}
	// 	}
	// });
}

getDatas();

// function addBlankRows(elementId, count) {
// 	const tbody = document.getElementById(elementId);
// 	for (let i = 0; i < count; i++) {
// 		const row = document.createElement("tr");
// 		for (let column = 0; column < 13; column++) {
// 			row.appendChild(document.createElement("td"));
// 		}
// 		tbody.appendChild(row);
// 	}
// }

// addBlankRows("page-rows", 20);
// addBlankRows("page-two-rows", 17);
