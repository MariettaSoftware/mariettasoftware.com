<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
<title>Books</title>
</head>

<body>
<?php
$xml = "<library><book name=\"Ss1\" src=\"\"/><book name=\"YP2\" /></library>";

$parser = xml_parser_create();

$a = array();
$i = array();

xml_parse_into_struct($parser, $xml, $a, $i);
print_r($a);
echo "<p>";
print_r($i);
xml_parser_free($parser);
?>

</body>
</html>
